"use client";

import { LayoutGroup, motion } from 'framer-motion';
import { Check, Layers } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  Tipos y datos (espejo de DATA_SEED.json → popcornPricing)                 */
/* -------------------------------------------------------------------------- */

export type PopcornSizeId =
  | 'para-llevar'
  | 'jumbo'
  | 'grandes'
  | 'medianas'
  | 'chicas';

export type FlavorId =
  | 'mantequilla'
  | 'caramelo'
  | 'takis'
  | 'doritos'
  | 'cheetos-mix';

export interface PopcornSizeOption {
  id: PopcornSizeId;
  name: string;
  weight: string;
  basePrice: number;
  flavorUpgradeCost: number;
}

export interface FlavorOption {
  id: FlavorId;
  name: string;
  isPremium: boolean;
}

export const POPCORN_SIZES: PopcornSizeOption[] = [
  { id: 'para-llevar', name: 'Para Llevar', weight: '360 gr', basePrice: 115, flavorUpgradeCost: 25 },
  { id: 'jumbo', name: 'Jumbo', weight: '203 gr', basePrice: 102, flavorUpgradeCost: 25 },
  { id: 'grandes', name: 'Grandes', weight: '127 gr', basePrice: 92, flavorUpgradeCost: 20 },
  { id: 'medianas', name: 'Medianas', weight: '116 gr', basePrice: 84, flavorUpgradeCost: 20 },
  { id: 'chicas', name: 'Chicas', weight: '82 gr', basePrice: 77, flavorUpgradeCost: 15 },
];

export const FLAVOR_OPTIONS: FlavorOption[] = [
  { id: 'mantequilla', name: 'Mantequilla', isPremium: false },
  { id: 'caramelo', name: 'Caramelo', isPremium: true },
  { id: 'takis', name: 'Takis', isPremium: true },
  { id: 'doritos', name: 'Doritos', isPremium: true },
  { id: 'cheetos-mix', name: 'Cheetos Mix', isPremium: true },
];

export const FLAVOR_UPGRADE_COST: Record<PopcornSizeId, number> = {
  'para-llevar': 25,
  jumbo: 25,
  grandes: 20,
  medianas: 20,
  chicas: 15,
};

export interface FlavorSelection {
  mode: 'single' | 'half';
  /** Sabor único, o primera mitad en modo "Mitad y Mitad". */
  primary: FlavorId;
  /** Segunda mitad (solo se usa en modo "half"). */
  secondary: FlavorId;
}

export const DEFAULT_FLAVOR_SELECTION: FlavorSelection = {
  mode: 'single',
  primary: 'mantequilla',
  secondary: 'caramelo',
};

/* -------------------------------------------------------------------------- */
/*  Lógica pura de precios / textos                                           */
/* -------------------------------------------------------------------------- */

const SPRING = { type: 'spring', stiffness: 380, damping: 28 } as const;

function getFlavor(id: FlavorId): FlavorOption {
  const found = FLAVOR_OPTIONS.find((f) => f.id === id);
  if (!found) {
    throw new Error(`Sabor desconocido: ${id}`);
  }
  return found;
}

/**
 * Recargo por sabor según tamaño.
 * - Mantequilla sola: +$0
 * - Cualquier sabor especial (solo o en alguna mitad): se cobra UNA sola vez el recargo del tamaño.
 */
export function getFlavorSurcharge(
  sizeId: PopcornSizeId,
  selection: FlavorSelection,
): number {
  const primaryPremium = getFlavor(selection.primary).isPremium;
  const secondaryPremium =
    selection.mode === 'half' ? getFlavor(selection.secondary).isPremium : false;
  return primaryPremium || secondaryPremium ? FLAVOR_UPGRADE_COST[sizeId] : 0;
}

export const flavorSurcharge = getFlavorSurcharge;

/** Texto tal cual lo captura el cajero: "Caramelo" o "Mitad Caramelo / Mitad Takis". */
export function describeFlavor(selection: FlavorSelection): string {
  const first = getFlavor(selection.primary).name;
  if (selection.mode === 'single') {
    return first;
  }
  const second = getFlavor(selection.secondary).name;
  if (selection.primary === selection.secondary) {
    return first;
  }
  return `Mitad ${first} / Mitad ${second}`;
}

export const describeFlavorSelection = describeFlavor;

function formatCost(cost: number): string {
  return cost === 0 ? '$0 extra' : `+$${cost}`;
}

/* -------------------------------------------------------------------------- */
/*  Subcomponentes                                                            */
/* -------------------------------------------------------------------------- */

interface CostBadgeProps {
  cost: number;
  size?: 'sm' | 'md';
}

function CostBadge({ cost, size = 'sm' }: CostBadgeProps) {
  const isFree = cost === 0;
  return (
    <span
      className={[
        'inline-flex items-center rounded-full font-extrabold tabular-nums leading-none',
        size === 'md' ? 'px-3 py-1.5 text-sm' : 'px-2 py-1 text-[11px]',
        isFree
          ? 'bg-[#16A34A]/20 text-[#4ADE80]'
          : 'bg-[#FACC15]/15 text-[#FACC15]',
      ].join(' ')}
      style={{ fontVariantNumeric: 'tabular-nums' }}
    >
      {formatCost(cost)}
    </span>
  );
}

interface FlavorGridProps {
  title?: string;
  slot: 'primary' | 'secondary';
  sizeId: PopcornSizeId;
  value: FlavorSelection;
  onSelect: (flavorId: FlavorId) => void;
  idPrefix: string;
}

function FlavorGrid({
  title,
  slot,
  sizeId,
  value,
  onSelect,
  idPrefix,
}: FlavorGridProps) {
  const selectedId = value[slot];

  return (
    <div className="flex flex-col gap-2">
      {title ? (
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#94A3B8]">
          {title}
        </p>
      ) : null}

      <LayoutGroup id={`${idPrefix}-${slot}`}>
        <div className="grid grid-cols-2 gap-2">
          {FLAVOR_OPTIONS.map((flavor) => {
            const isSelected = flavor.id === selectedId;
            const candidate: FlavorSelection = { ...value, [slot]: flavor.id };
            const cost = getFlavorSurcharge(sizeId, candidate);

            return (
              <motion.button
                key={flavor.id}
                type="button"
                aria-pressed={isSelected}
                whileTap={{ scale: 0.96 }}
                transition={SPRING}
                onClick={() => onSelect(flavor.id)}
                className={[
                  'relative flex min-h-[64px] flex-col items-start justify-between gap-2 overflow-hidden rounded-2xl border px-3 py-2.5 text-left',
                  isSelected
                    ? 'border-[#FACC15]/70'
                    : 'border-white/10 bg-[#141B2D]',
                  flavor.id === 'mantequilla' ? 'col-span-2' : '',
                ].join(' ')}
              >
                {isSelected ? (
                  <motion.span
                    layoutId={`${idPrefix}-${slot}-flavor-pill`}
                    transition={SPRING}
                    className="absolute inset-0 rounded-2xl bg-[#FACC15]/10"
                  />
                ) : null}

                <span className="relative z-10 flex w-full items-center justify-between gap-2">
                  <span
                    className={[
                      'text-sm font-extrabold tracking-tight',
                      isSelected ? 'text-white' : 'text-[#E2E8F0]',
                    ].join(' ')}
                  >
                    {flavor.name}
                  </span>
                  {isSelected ? (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={SPRING}
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FACC15] text-[#090D16]"
                    >
                      <Check size={13} strokeWidth={3.5} aria-hidden="true" />
                    </motion.span>
                  ) : null}
                </span>

                <span className="relative z-10">
                  <CostBadge cost={cost} />
                </span>
              </motion.button>
            );
          })}
        </div>
      </LayoutGroup>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  FlavorSelector                                                            */
/* -------------------------------------------------------------------------- */

export interface FlavorSelectorProps {
  /** Tamaño efectivo de la palomita (define cuánto cuesta el cambio de sabor). */
  sizeId: PopcornSizeId;
  value: FlavorSelection;
  onChange: (next: FlavorSelection) => void;
  /** Título de la sección, por ejemplo "Sabor de palomitas". */
  label?: string;
  /** Prefijo único para evitar choques de layoutId si hay varios selectores en pantalla. */
  idPrefix?: string;
}

export default function FlavorSelector({
  sizeId,
  value,
  onChange,
  label = 'Sabor de palomitas',
  idPrefix = 'flavor',
}: FlavorSelectorProps) {
  const isHalf = value.mode === 'half';
  const totalCost = getFlavorSurcharge(sizeId, value);
  const sizeName = POPCORN_SIZES.find((s) => s.id === sizeId)?.name ?? '';

  const toggleHalf = () => {
    if (isHalf) {
      onChange({ ...value, mode: 'single' });
      return;
    }
    const nextSecondary: FlavorId =
      value.primary === 'mantequilla' ? 'caramelo' : 'mantequilla';
    onChange({ mode: 'half', primary: value.primary, secondary: nextSecondary });
  };

  return (
    <section className="flex flex-col gap-3" aria-label={label}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-black tracking-[-0.02em] text-white">
          {label}
        </h3>
        <span className="text-xs font-semibold text-[#94A3B8]">
          Tamaño {sizeName}
        </span>
      </div>

      {/* Resumen con badge de costo */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#141B2D] px-4 py-3">
        <div className="flex min-w-0 flex-col">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
            Tu elección
          </span>
          <span className="truncate text-sm font-extrabold text-white">
            {describeFlavor(value)}
          </span>
        </div>
        <CostBadge cost={totalCost} size="md" />
      </div>

      {/* Switch Mitad y Mitad */}
      <button
        type="button"
        role="switch"
        aria-checked={isHalf}
        onClick={toggleHalf}
        className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#141B2D] px-4 py-3 text-left"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6D28D9]/30 text-[#C4B5FD]">
            <Layers size={18} aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="text-sm font-extrabold text-white">
              Mitad y Mitad
            </span>
            <span className="text-xs font-medium text-[#94A3B8]">
              Dos sabores en la misma palomita
            </span>
          </span>
        </span>

        <span
          className={[
            'flex h-7 w-12 shrink-0 items-center rounded-full p-1',
            isHalf ? 'justify-end bg-[#FACC15]' : 'justify-start bg-[#334155]',
          ].join(' ')}
        >
          <motion.span
            layout
            transition={SPRING}
            className="h-5 w-5 rounded-full bg-white shadow"
          />
        </span>
      </button>

      {/* Selección de sabores */}
      {isHalf ? (
        <div className="flex flex-col gap-4">
          <FlavorGrid
            title="Mitad 1"
            slot="primary"
            sizeId={sizeId}
            value={value}
            idPrefix={idPrefix}
            onSelect={(flavorId) => onChange({ ...value, primary: flavorId })}
          />
          <FlavorGrid
            title="Mitad 2"
            slot="secondary"
            sizeId={sizeId}
            value={value}
            idPrefix={idPrefix}
            onSelect={(flavorId) => onChange({ ...value, secondary: flavorId })}
          />
          <p className="text-xs font-medium text-[#94A3B8]">
            Si al menos una mitad es sabor especial, el cargo por sabor se cobra
            una sola vez ({formatCost(FLAVOR_UPGRADE_COST[sizeId])} en {sizeName}).
          </p>
        </div>
      ) : (
        <FlavorGrid
          slot="primary"
          sizeId={sizeId}
          value={value}
          idPrefix={idPrefix}
          onSelect={(flavorId) => onChange({ ...value, primary: flavorId })}
        />
      )}
    </section>
  );
}