"use client";

import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useDragControls,
  type PanInfo,
} from 'framer-motion';
import { Minus, Plus, X } from 'lucide-react';
import FlavorSelector, {
  DEFAULT_FLAVOR_SELECTION,
  describeFlavorSelection,
  flavorSurcharge,
  type FlavorSelection,
  type PopcornSizeId,
} from './FlavorSelector';

/* -------------------------------------------------------------------------- */
/*  Datos base (DATA_SEED.json + BUSINESS_RULES.md)                           */
/* -------------------------------------------------------------------------- */

const SPRING = { type: 'spring', stiffness: 380, damping: 28 } as const;

export const TAKEAWAY_UPGRADE_PRICE = 13;

export const SODA_FLAVORS = [
  'Coca-Cola',
  'Coca-Cola Sin Azúcar',
  'Sprite',
  'Fanta',
  'Sidral Mundet',
  'Fuze Tea',
  'Valle Frut',
] as const;

export type SodaFlavor = (typeof SODA_FLAVORS)[number];

interface PopcornSizeData {
  id: PopcornSizeId;
  name: string;
  weight: string;
  basePrice: number;
}

export const POPCORN_SIZES: PopcornSizeData[] = [
  { id: 'para-llevar', name: 'Para Llevar', weight: '360 gr', basePrice: 115 },
  { id: 'jumbo', name: 'Jumbo', weight: '203 gr', basePrice: 102 },
  { id: 'grandes', name: 'Grandes', weight: '127 gr', basePrice: 92 },
  { id: 'medianas', name: 'Medianas', weight: '116 gr', basePrice: 84 },
  { id: 'chicas', name: 'Chicas', weight: '82 gr', basePrice: 77 },
];

const SIZE_BY_ID: Record<PopcornSizeId, PopcornSizeData> = POPCORN_SIZES.reduce(
  (acc, size) => {
    acc[size.id] = size;
    return acc;
  },
  {} as Record<PopcornSizeId, PopcornSizeData>
);

type ThemeColor = 'magenta' | 'blue' | 'purple' | 'cyan';

const THEME_GRADIENT: Record<ThemeColor, string> = {
  magenta: 'from-[#D90479] to-[#6D28D9]',
  blue: 'from-[#1D4ED8] to-[#0F2C67]',
  purple: 'from-[#6D28D9] to-[#1D4ED8]',
  cyan: 'from-[#0891B2] to-[#1D4ED8]',
};

/* -------------------------------------------------------------------------- */
/*  Tipos públicos                                                            */
/* -------------------------------------------------------------------------- */

export interface DrawerItem {
  id: string;
  kind: 'combo' | 'popcorn';
  name: string;
  summary: string;
  /** Precio base del combo (con palomitas en su tamaño por defecto). En palomitas individuales se calcula por tamaño. */
  basePrice: number;
  themeColor: ThemeColor;
  hasPopcorn: boolean;
  popcornCount: number;
  /** Tamaño de palomita por defecto (Jumbo en los combos elegibles). */
  defaultSizeId: PopcornSizeId;
  /** Solo en palomitas individuales: permite elegir entre los 5 tamaños. */
  allowSizeChoice: boolean;
  /** Combos con Jumbo elegibles para agrandar a "Para Llevar" (+$13). */
  allowTakeawayUpgrade: boolean;
  takeawayUpgradePrice: number;
  /** Etiqueta mostrada para el tamaño por defecto (ej. "Junior"). */
  defaultSizeLabel?: string;
  drinkSlots: number;
  drinkSizeLabel: string;
}

export interface CartLineDraft {
  productId: string;
  /** Nombre tal como lo captura el cajero, ej. "COMBO CUATES (PARA LLEVAR)". */
  ticketTitle: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  popcornSizeId: PopcornSizeId | null;
  flavor: FlavorSelection | null;
  drinks: SodaFlavor[];
  /** Renglones de detalle, ej. "Palomitas: Para Llevar — Mitad Caramelo / Mitad Takis". */
  ticketLines: string[];
}

/* -------------------------------------------------------------------------- */
/*  Constructores de DrawerItem a partir de DATA_SEED.json                    */
/* -------------------------------------------------------------------------- */

interface ComboRule {
  hasPopcorn: boolean;
  popcornCount: number;
  defaultSizeId: PopcornSizeId;
  defaultSizeLabel?: string;
  allowTakeawayUpgrade: boolean;
  drinkSlots: number;
  drinkSizeLabel: string;
}

const COMBO_RULES: Record<string, ComboRule> = {
  'combo-cuates': { hasPopcorn: true, popcornCount: 1, defaultSizeId: 'jumbo', allowTakeawayUpgrade: true, drinkSlots: 2, drinkSizeLabel: 'Jumbo' },
  'combo-clasico': { hasPopcorn: true, popcornCount: 1, defaultSizeId: 'jumbo', allowTakeawayUpgrade: true, drinkSlots: 1, drinkSizeLabel: 'Jumbo' },
  'combo-nachos-pareja': { hasPopcorn: true, popcornCount: 1, defaultSizeId: 'jumbo', allowTakeawayUpgrade: true, drinkSlots: 2, drinkSizeLabel: 'Jumbo' },
  'combo-icee': { hasPopcorn: true, popcornCount: 1, defaultSizeId: 'jumbo', allowTakeawayUpgrade: true, drinkSlots: 0, drinkSizeLabel: 'Jumbo' },
  'combo-nachos-ind': { hasPopcorn: true, popcornCount: 1, defaultSizeId: 'jumbo', allowTakeawayUpgrade: true, drinkSlots: 1, drinkSizeLabel: 'Jumbo' },
  'combo-junior': { hasPopcorn: true, popcornCount: 1, defaultSizeId: 'chicas', defaultSizeLabel: 'Junior', allowTakeawayUpgrade: false, drinkSlots: 1, drinkSizeLabel: 'Mediano' },
  'maxicombo-mix': { hasPopcorn: true, popcornCount: 1, defaultSizeId: 'jumbo', allowTakeawayUpgrade: false, drinkSlots: 2, drinkSizeLabel: 'Jumbo' },
  'maxicombo-familiar': { hasPopcorn: true, popcornCount: 2, defaultSizeId: 'jumbo', allowTakeawayUpgrade: false, drinkSlots: 3, drinkSizeLabel: 'Jumbo' },
  'maxicombo-micha': { hasPopcorn: true, popcornCount: 1, defaultSizeId: 'jumbo', allowTakeawayUpgrade: false, drinkSlots: 2, drinkSizeLabel: 'Jumbo' },
};

export interface ComboSource {
  id: string;
  name: string;
  basePrice: number;
  themeColor?: string;
  description?: string;
  summary?: string;
}

function toThemeColor(value: string | undefined): ThemeColor {
  return value === 'magenta' || value === 'blue' || value === 'purple' || value === 'cyan'
    ? value
    : 'blue';
}

export function comboToDrawerItem(combo: ComboSource): DrawerItem {
  const rule: ComboRule = COMBO_RULES[combo.id] ?? {
    hasPopcorn: true,
    popcornCount: 1,
    defaultSizeId: 'jumbo',
    allowTakeawayUpgrade: false,
    drinkSlots: 0,
    drinkSizeLabel: 'Jumbo',
  };
  return {
    id: combo.id,
    kind: 'combo',
    name: combo.name,
    summary: combo.summary ?? combo.description ?? '',
    basePrice: combo.basePrice,
    themeColor: toThemeColor(combo.themeColor),
    hasPopcorn: rule.hasPopcorn,
    popcornCount: rule.popcornCount,
    defaultSizeId: rule.defaultSizeId,
    allowSizeChoice: false,
    allowTakeawayUpgrade: rule.allowTakeawayUpgrade,
    takeawayUpgradePrice: TAKEAWAY_UPGRADE_PRICE,
    defaultSizeLabel: rule.defaultSizeLabel,
    drinkSlots: rule.drinkSlots,
    drinkSizeLabel: rule.drinkSizeLabel,
  };
}

export function popcornToDrawerItem(sizeId: PopcornSizeId = 'jumbo'): DrawerItem {
  const size = SIZE_BY_ID[sizeId];
  return {
    id: `palomitas-${sizeId}`,
    kind: 'popcorn',
    name: 'Palomitas',
    summary: `${size.name} (${size.weight})`,
    basePrice: size.basePrice,
    themeColor: 'magenta',
    hasPopcorn: true,
    popcornCount: 1,
    defaultSizeId: sizeId,
    allowSizeChoice: true,
    allowTakeawayUpgrade: false,
    takeawayUpgradePrice: 0,
    drinkSlots: 0,
    drinkSizeLabel: '',
  };
}

/* -------------------------------------------------------------------------- */
/*  Precio de odómetro animado (AnimatedPrice sin refs en render)             */
/* -------------------------------------------------------------------------- */

interface AnimatedPriceProps {
  value: number;
  prefix?: string;
  className?: string;
  flashColor?: string;
}

const priceVariants = {
  enter: (dir: number) => ({ y: `${dir * 100}%`, opacity: 0 }),
  center: (flash: string) => ({
    y: '0%',
    opacity: 1,
    backgroundColor: [flash, 'rgba(255,255,255,0)'],
  }),
  exit: (dir: number) => ({ y: `${dir * -100}%`, opacity: 0 }),
};

function AnimatedPrice({
  value,
  prefix = '$',
  className = '',
  flashColor = 'rgba(250,204,21,0.7)',
}: AnimatedPriceProps) {
  const [prevValue, setPrevValue] = useState<number>(value);
  const [direction, setDirection] = useState<number>(1);

  if (value !== prevValue) {
    setDirection(value >= prevValue ? 1 : -1);
    setPrevValue(value);
  }

  return (
    <span
      className={`relative inline-flex overflow-hidden rounded-md align-bottom tabular-nums ${className}`}
      style={{ fontVariantNumeric: 'tabular-nums' }}
    >
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <motion.span
          key={value}
          custom={direction}
          initial="enter"
          animate="center"
          exit="exit"
          variants={{
            enter: priceVariants.enter,
            center: () => priceVariants.center(flashColor),
            exit: priceVariants.exit,
          }}
          transition={{ ...SPRING, backgroundColor: { duration: 0.5 } }}
          className="inline-block px-0.5"
        >
          {prefix}
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Segmented control con layoutId                                            */
/* -------------------------------------------------------------------------- */

interface SegmentedOption<T extends string> {
  id: T;
  label: string;
  sub?: string;
}

interface SegmentedProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (id: T) => void;
  cols: number;
  ariaLabel: string;
}

function Segmented<T extends string>({
  options,
  value,
  onChange,
  cols,
  ariaLabel,
}: SegmentedProps<T>) {
  const uid = useId();
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="grid gap-1.5 rounded-3xl bg-[#0A0E1A] p-1.5"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <motion.button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            whileTap={{ scale: 0.96 }}
            onClick={() => onChange(option.id)}
            className="relative flex min-h-[52px] flex-col items-center justify-center rounded-2xl px-2 py-2 text-center"
          >
            {selected ? (
              <motion.span
                layoutId={`${uid}-segment`}
                transition={SPRING}
                className="absolute inset-0 rounded-2xl bg-[#FACC15]"
              />
            ) : null}
            <span
              className={`relative z-10 text-sm font-black tracking-[-0.02em] tabular-nums ${
                selected ? 'text-[#090D16]' : 'text-white'
              }`}
            >
              {option.label}
            </span>
            {option.sub ? (
              <span
                className={`relative z-10 text-[11px] font-semibold ${
                  selected ? 'text-[#090D16]/70' : 'text-[#94A3B8]'
                }`}
              >
                {option.sub}
              </span>
            ) : null}
          </motion.button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Selector de refresco (por bebida)                                         */
/* -------------------------------------------------------------------------- */

interface SodaPickerProps {
  title: string;
  value: SodaFlavor;
  onChange: (flavor: SodaFlavor) => void;
}

function SodaPicker({ title, value, onChange }: SodaPickerProps) {
  const uid = useId();
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">{title}</p>
        <span className="rounded-full bg-[#16A34A] px-2 py-0.5 text-[11px] font-extrabold leading-none text-white">
          Sin costo extra
        </span>
      </div>
      <div role="radiogroup" aria-label={title} className="flex flex-wrap gap-2">
        {SODA_FLAVORS.map((soda) => {
          const selected = soda === value;
          return (
            <motion.button
              key={soda}
              type="button"
              role="radio"
              aria-checked={selected}
              whileTap={{ scale: 0.96 }}
              onClick={() => onChange(soda)}
              className={`relative rounded-full border px-3.5 py-2 text-sm font-bold ${
                selected ? 'border-transparent' : 'border-white/10 bg-[#141B2D]'
              }`}
            >
              {selected ? (
                <motion.span
                  layoutId={`${uid}-soda`}
                  transition={SPRING}
                  className="absolute inset-0 rounded-full bg-[#FACC15]"
                />
              ) : null}
              <span className={`relative z-10 ${selected ? 'text-[#090D16]' : 'text-white'}`}>
                {soda}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Contenido interno del Sheet (se reinicia por key al cambiar de producto)  */
/* -------------------------------------------------------------------------- */

interface DrawerSheetContentProps {
  item: DrawerItem;
  onClose: () => void;
  onAdd: (line: CartLineDraft) => void;
}

function DrawerSheetContent({ item, onClose, onAdd }: DrawerSheetContentProps) {
  const dragControls = useDragControls();

  const [sizeId, setSizeId] = useState<PopcornSizeId>(item.defaultSizeId);
  const [flavor, setFlavor] = useState<FlavorSelection>(DEFAULT_FLAVOR_SELECTION);
  const [drinks, setDrinks] = useState<SodaFlavor[]>(() =>
    Array.from({ length: item.drinkSlots }, () => 'Coca-Cola' as SodaFlavor)
  );
  const [quantity, setQuantity] = useState<number>(1);

  const pricing = useMemo(() => {
    const isTakeaway = item.allowTakeawayUpgrade && sizeId === 'para-llevar';
    const base = item.kind === 'popcorn' ? SIZE_BY_ID[sizeId].basePrice : item.basePrice;
    const takeaway = isTakeaway ? item.takeawayUpgradePrice : 0;
    const flavorCost = item.hasPopcorn ? flavorSurcharge(sizeId, flavor) * item.popcornCount : 0;
    const unit = base + takeaway + flavorCost;
    return { base, takeaway, flavor: flavorCost, unit, total: unit * quantity };
  }, [item, sizeId, flavor, quantity]);

  const handleDragEnd = useCallback(
    (_: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
      if (info.offset.y > 120 || info.velocity.y > 600) onClose();
    },
    [onClose]
  );

  const setDrinkAt = (index: number, soda: SodaFlavor) => {
    setDrinks((current) => current.map((value, i) => (i === index ? soda : value)));
  };

  const handleAdd = () => {
    const isTakeaway = item.allowTakeawayUpgrade && sizeId === 'para-llevar';
    const sizeName =
      item.kind === 'combo' && item.defaultSizeLabel && !item.allowTakeawayUpgrade
        ? item.defaultSizeLabel
        : SIZE_BY_ID[sizeId].name;

    const ticketTitle =
      item.kind === 'popcorn'
        ? `PALOMITAS ${SIZE_BY_ID[sizeId].name.toUpperCase()}`
        : `${item.name.toUpperCase()}${isTakeaway ? ' (PARA LLEVAR)' : ''}`;

    const ticketLines: string[] = [];
    if (item.hasPopcorn) {
      ticketLines.push(`Palomitas: ${sizeName} — ${describeFlavorSelection(flavor)}`);
    }
    drinks.forEach((soda, index) => {
      const label = item.drinkSlots > 1 ? `Bebida ${index + 1}` : 'Bebida';
      ticketLines.push(`${label}: Refresco ${item.drinkSizeLabel} ${soda}`);
    });

    onAdd({
      productId: item.id,
      ticketTitle,
      quantity,
      unitPrice: pricing.unit,
      totalPrice: pricing.total,
      popcornSizeId: item.hasPopcorn ? sizeId : null,
      flavor: item.hasPopcorn ? flavor : null,
      drinks,
      ticketLines,
    });
    onClose();
  };

  const sizeOptions: SegmentedOption<PopcornSizeId>[] = useMemo(() => {
    if (item.allowSizeChoice) {
      return POPCORN_SIZES.map((size) => ({
        id: size.id,
        label: size.name,
        sub: `${size.weight} · $${size.basePrice}`,
      }));
    }
    if (item.allowTakeawayUpgrade) {
      return [
        { id: 'jumbo', label: `Jumbo ($${item.basePrice})`, sub: 'Palomitas Jumbo estándar' },
        {
          id: 'para-llevar',
          label: `Para Llevar ($${item.basePrice + item.takeawayUpgradePrice})`,
          sub: `+$${item.takeawayUpgradePrice} · caja grande con asa`,
        },
      ];
    }
    return [];
  }, [item]);

  const gradient = THEME_GRADIENT[item.themeColor];

  return (
    <motion.div
      key="sheet"
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={SPRING}
      drag="y"
      dragListener={false}
      dragControls={dragControls}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 0.6 }}
      onDragEnd={handleDragEnd}
      className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[92dvh] w-full max-w-[480px] flex-col overflow-hidden rounded-t-[32px] border border-white/10 bg-[#1E2942] shadow-2xl"
    >
      {/* Cabecera (zona de arrastre) */}
      <div
        onPointerDown={(event) => dragControls.start(event)}
        className={`relative shrink-0 touch-none bg-gradient-to-br ${gradient} px-5 pb-5 pt-3`}
      >
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-white/40" />
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={onClose}
          onPointerDown={(event) => event.stopPropagation()}
          aria-label="Cerrar"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/30 text-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </motion.button>
        <h2 className="pr-12 text-2xl font-black tracking-[-0.02em] text-white">
          {item.name}
        </h2>
        {item.summary ? (
          <p className="mt-1 pr-6 text-sm font-semibold text-white/80">{item.summary}</p>
        ) : null}
      </div>

      {/* Contenido */}
      <div className="flex-1 space-y-7 overflow-y-auto overscroll-contain px-5 py-6">
        {/* Tamaño */}
        {sizeOptions.length > 0 ? (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black tracking-[-0.02em] text-white">
                {item.allowSizeChoice ? 'Tamaño' : 'Tamaño de palomitas'}
              </h3>
              {item.allowTakeawayUpgrade ? (
                <span className="rounded-full bg-[#FACC15] px-2.5 py-1 text-[11px] font-extrabold leading-none text-[#090D16]">
                  Para Llevar +${item.takeawayUpgradePrice}
                </span>
              ) : null}
            </div>
            <Segmented
              options={sizeOptions}
              value={sizeId}
              onChange={setSizeId}
              cols={item.allowSizeChoice ? 3 : 2}
              ariaLabel="Tamaño de palomitas"
            />
          </section>
        ) : null}

        {/* Sabor */}
        {item.hasPopcorn ? (
          <FlavorSelector sizeId={sizeId} value={flavor} onChange={setFlavor} />
        ) : null}

        {/* Bebidas */}
        {item.drinkSlots > 0 ? (
          <section className="space-y-5">
            <div>
              <h3 className="text-lg font-black tracking-[-0.02em] text-white">
                {item.drinkSlots > 1 ? 'Refrescos' : 'Refresco'}
              </h3>
              <p className="mt-0.5 text-xs font-semibold text-[#94A3B8]">
                {item.drinkSizeLabel} · Fuze Tea y Valle Frut sin costo extra
              </p>
            </div>
            {drinks.map((soda, index) => (
              <SodaPicker
                key={index}
                title={item.drinkSlots > 1 ? `Bebida ${index + 1}` : 'Sabor'}
                value={soda}
                onChange={(next) => setDrinkAt(index, next)}
              />
            ))}
          </section>
        ) : null}
      </div>

      {/* Pie fijo: cantidad + botón con precio dinámico */}
      <div className="shrink-0 border-t border-white/10 bg-[#1E2942] px-5 pb-6 pt-4">
        <div className="flex items-center gap-3">
          <div className="flex shrink-0 items-center gap-1 rounded-2xl bg-[#0A0E1A] p-1">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label="Quitar uno"
              className="flex h-11 w-11 items-center justify-center rounded-xl text-white disabled:opacity-30"
            >
              <Minus className="h-5 w-5" aria-hidden="true" />
            </motion.button>
            <span className="w-6 text-center text-base font-black tabular-nums text-white">
              {quantity}
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              aria-label="Agregar uno"
              className="flex h-11 w-11 items-center justify-center rounded-xl text-white"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
            </motion.button>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handleAdd}
            className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-[#FACC15] px-4 text-base font-black tracking-[-0.02em] text-[#090D16]"
          >
            <span>Agregar al pedido •</span>
            <AnimatedPrice
              value={pricing.total}
              flashColor="rgba(255,255,255,0.85)"
              className="text-lg font-black"
            />
          </motion.button>
        </div>

        {/* Desglose */}
        <p className="mt-3 text-center text-xs font-semibold tabular-nums text-[#94A3B8]">
          Base ${pricing.base}
          {pricing.takeaway > 0 ? ` + Para Llevar $${pricing.takeaway}` : ''}
          {pricing.flavor > 0 ? ` + Sabor $${pricing.flavor}` : ''}
          {quantity > 1 ? ` · x${quantity}` : ''}
        </p>
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ComboDrawer                                                               */
/* -------------------------------------------------------------------------- */

export interface ComboDrawerProps {
  open: boolean;
  item: DrawerItem | null;
  onClose: () => void;
  onAdd: (line: CartLineDraft) => void;
}

export default function ComboDrawer({ open, item, onClose, onAdd }: ComboDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && item ? (
        <div
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label={`Personalizar ${item.name}`}
        >
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-[2px]"
          />

          <DrawerSheetContent
            key={item.id}
            item={item}
            onClose={onClose}
            onAdd={onAdd}
          />
        </div>
      ) : null}
    </AnimatePresence>
  );
}