"use client";

import { useState } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { CupSoda, Candy, Plus, Popcorn, Snowflake, UtensilsCrossed } from "lucide-react";
import type { LucideIcon } from "lucide-react";

/* ───────────────────────── Tipos ───────────────────────── */

export type ComboThemeColor = "magenta" | "blue" | "purple" | "cyan";
export type ComboItemType = "popcorn" | "drink" | "food" | "icee" | "candy";
export type FeaturedPopcornSize = "jumbo" | "para-llevar";

export interface FeaturedComboItem {
  type: ComboItemType;
  label: string;
  defaultSize?: string;
  canUpgradeToTakeaway?: boolean;
  takeawayUpgradePrice?: number;
  count?: number;
}

export interface FeaturedCombo {
  id: string;
  name: string;
  tag: string;
  basePrice: number;
  themeColor: ComboThemeColor;
  description: string;
  items: FeaturedComboItem[];
}

export interface FeaturedCustomizeSelection {
  combo: FeaturedCombo;
  popcornSize: FeaturedPopcornSize;
  /** Precio unitario ya con el agrandado "Para Llevar" (si aplica). El sabor se cobra en el personalizador. */
  unitPrice: number;
}

interface FeaturedCombosProps {
  combos: FeaturedCombo[];
  onCustomize: (selection: FeaturedCustomizeSelection) => void;
}

/* ───────────────────────── Constantes de estilo ───────────────────────── */

const SPRING = { type: "spring", stiffness: 380, damping: 28 } as const;

const THEME_GRADIENT: Record<ComboThemeColor, string> = {
  magenta: "bg-gradient-to-br from-[#D90479] via-[#B0057F] to-[#6D28D9]",
  blue: "bg-gradient-to-br from-[#1D4ED8] via-[#173DA8] to-[#0F2C67]",
  purple: "bg-gradient-to-br from-[#6D28D9] via-[#5B21B6] to-[#3B1585]",
  cyan: "bg-gradient-to-br from-[#0891B2] via-[#1D6FD0] to-[#1D4ED8]",
};

const THEME_GLOW: Record<ComboThemeColor, string> = {
  magenta: "shadow-[0_18px_40px_-12px_rgba(217,4,121,0.55)]",
  blue: "shadow-[0_18px_40px_-12px_rgba(29,78,216,0.55)]",
  purple: "shadow-[0_18px_40px_-12px_rgba(109,40,217,0.55)]",
  cyan: "shadow-[0_18px_40px_-12px_rgba(8,145,178,0.55)]",
};

/** Emoji de respaldo: se usa si un combo no tiene imagen o si la imagen no carga. */
const THEME_EMOJI: Record<ComboThemeColor, string> = {
  magenta: "🍿",
  blue: "🌭",
  purple: "🧀",
  cyan: "🧊",
};

/**
 * Imagen flotante de cada combo (PNG con fondo transparente en /public).
 * Para agregar otro combo: guarda su PNG en public/images/combos/ y añade una línea aquí.
 */
const HERO_IMAGES: Partial<Record<string, string>> = {
  "combo-cuates": "/images/combos/combo-cuates.png",
};

const HERO_IMAGE_WIDTH = 593;
const HERO_IMAGE_HEIGHT = 440;

const ITEM_ICON: Record<ComboItemType, LucideIcon> = {
  popcorn: Popcorn,
  drink: CupSoda,
  food: UtensilsCrossed,
  icee: Snowflake,
  candy: Candy,
};

const SIZE_LABEL: Record<FeaturedPopcornSize, string> = {
  jumbo: "Jumbo",
  "para-llevar": "Para Llevar",
};

/* ───────────────────────── Utilidades ───────────────────────── */

const formatMXN = (value: number): string => `$${value}`;

function getTakeawayUpgradePrice(combo: FeaturedCombo): number {
  const popcorn = combo.items.find((item) => item.type === "popcorn" && item.canUpgradeToTakeaway);
  return popcorn?.takeawayUpgradePrice ?? 0;
}

function getItemLabel(item: FeaturedComboItem, size: FeaturedPopcornSize): string {
  if (item.type === "popcorn") {
    const sizeName = item.canUpgradeToTakeaway
      ? SIZE_LABEL[size]
      : item.defaultSize ?? "";
    return `${item.label} ${sizeName}`.trim();
  }
  return item.label;
}

/* ───────────────────────── Variantes de animación ───────────────────────── */

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: SPRING },
};

/* ───────────────────────── Precio animado (slide vertical + destello) ───────────────────────── */

function SlidingPrice({ value }: { value: number }) {
  return (
    <span
      className="relative inline-flex h-[1em] items-center overflow-hidden align-middle leading-none"
      style={{ fontVariantNumeric: "tabular-nums" }}
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "100%", opacity: 0, color: "#FACC15" }}
          animate={{ y: "0%", opacity: 1, color: "#FFFFFF" }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={SPRING}
          className="inline-block"
        >
          {formatMXN(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* ───────────────────────── Selector segmentado Jumbo / Para Llevar ───────────────────────── */

interface SizeSwitchProps {
  comboId: string;
  basePrice: number;
  takeawayPrice: number;
  value: FeaturedPopcornSize;
  onChange: (size: FeaturedPopcornSize) => void;
}

function SizeSwitch({ comboId, basePrice, takeawayPrice, value, onChange }: SizeSwitchProps) {
  const options: { id: FeaturedPopcornSize; label: string }[] = [
    { id: "jumbo", label: `Jumbo (${formatMXN(basePrice)})` },
    { id: "para-llevar", label: `Para Llevar (${formatMXN(takeawayPrice)})` },
  ];

  return (
    <div
      role="radiogroup"
      aria-label="Tamaño de palomitas"
      className="relative mt-4 flex w-full gap-1 rounded-full border border-white/15 bg-black/30 p-1"
    >
      {options.map((option) => {
        const isActive = option.id === value;
        return (
          <motion.button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            whileTap={{ scale: 0.96 }}
            onClick={() => onChange(option.id)}
            className={`relative z-10 flex-1 rounded-full px-2 py-2.5 text-[13px] font-extrabold tracking-tight transition-colors ${
              isActive ? "text-[#090D16]" : "text-white/80"
            }`}
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {isActive && (
              <motion.span
                layoutId={`${comboId}-size-pill`}
                transition={SPRING}
                className="absolute inset-0 -z-10 rounded-full bg-[#FACC15] shadow-[0_4px_14px_-2px_rgba(250,204,21,0.6)]"
              />
            )}
            <span className="relative">{option.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

/* ───────────────────────── Tarjeta Hero ───────────────────────── */

interface ComboHeroCardProps {
  combo: FeaturedCombo;
  onCustomize: (selection: FeaturedCustomizeSelection) => void;
}

function ComboHeroCard({ combo, onCustomize }: ComboHeroCardProps) {
  const isCuates = combo.id === "combo-cuates";
  const takeawayUpgrade = getTakeawayUpgradePrice(combo);
  const [size, setSize] = useState<FeaturedPopcornSize>("jumbo");
  const [imageFailed, setImageFailed] = useState(false);

  const effectiveSize: FeaturedPopcornSize = isCuates ? size : "jumbo";
  const unitPrice = combo.basePrice + (effectiveSize === "para-llevar" ? takeawayUpgrade : 0);
  const takeawayPrice = combo.basePrice + takeawayUpgrade;

  const heroImage = imageFailed ? undefined : HERO_IMAGES[combo.id];
  const textWidthClass = heroImage ? "max-w-[56%]" : "max-w-[70%]";

  const handleCustomize = () => {
    onCustomize({ combo, popcornSize: effectiveSize, unitPrice });
  };

  return (
    <motion.article
      variants={cardVariants}
      className={`relative rounded-[28px] border border-white/15 p-5 ${THEME_GRADIENT[combo.themeColor]} ${THEME_GLOW[combo.themeColor]}`}
    >
      {/* Ilustración flotante: foto del combo (o emoji de respaldo) */}
      {heroImage ? (
        <motion.img
          src={heroImage}
          alt=""
          aria-hidden
          draggable={false}
          width={HERO_IMAGE_WIDTH}
          height={HERO_IMAGE_HEIGHT}
          decoding="async"
          onError={() => setImageFailed(true)}
          initial={{ rotate: -3, y: 0 }}
          animate={{ rotate: [-3, -5, -3], y: [0, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          style={{ height: "auto" }}
          className="pointer-events-none absolute -right-3 -top-25 w-[149px] select-none drop-shadow-[0_14px_18px_rgba(0,0,0,0.45)]"
        />
      ) : (
        <motion.div
          aria-hidden
          initial={{ rotate: -3 }}
          animate={{ rotate: [-3, -6, -3], y: [0, -4, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -right-2 -top-6 select-none text-[84px] leading-none drop-shadow-[0_10px_16px_rgba(0,0,0,0.45)]"
        >
          {THEME_EMOJI[combo.themeColor]}
        </motion.div>
      )}

      {/* Badge */}
      <span className="inline-flex items-center rounded-full border border-white/20 bg-black/30 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white">
        {combo.tag}
      </span>

      {/* Título */}
      <h3
        className={`mt-3 ${textWidthClass} font-['Plus_Jakarta_Sans','Outfit',sans-serif] text-[26px] font-black leading-[1.05] tracking-[-0.02em] text-white`}
      >
        {combo.name}
      </h3>
      <p className={`mt-1 ${textWidthClass} text-[13px] font-semibold text-white/80`}>
        {combo.description}
      </p>

      {/* Qué incluye */}
      <ul className="mt-4 flex flex-col gap-2" aria-label={`Incluye ${combo.name}`}>
        {combo.items.map((item, index) => {
          const Icon = ITEM_ICON[item.type];
          return (
            <li
              key={`${combo.id}-${item.type}-${index}`}
              className="flex items-center gap-2.5 rounded-2xl bg-black/25 px-3 py-2"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[#FACC15]">
                <Icon size={17} strokeWidth={2.4} />
              </span>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={getItemLabel(item, effectiveSize)}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                  className="text-[14px] font-bold leading-tight text-white"
                >
                  {getItemLabel(item, effectiveSize)}
                </motion.span>
              </AnimatePresence>
            </li>
          );
        })}
      </ul>

      {/* Selector Jumbo / Para Llevar (solo Combo Cuates) */}
      {isCuates && (
        <SizeSwitch
          comboId={combo.id}
          basePrice={combo.basePrice}
          takeawayPrice={takeawayPrice}
          value={size}
          onChange={setSize}
        />
      )}

      {/* Precio + CTA */}
      <div className="mt-5 flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-[11px] font-bold uppercase tracking-wide text-white/70">Desde</span>
          <span
            className="text-[34px] font-black leading-none tracking-[-0.02em] text-white"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            <SlidingPrice value={unitPrice} />
          </span>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          transition={SPRING}
          onClick={handleCustomize}
          className="flex items-center gap-2 rounded-full bg-[#FACC15] px-5 py-3.5 text-[15px] font-black tracking-tight text-[#090D16] shadow-[0_8px_20px_-6px_rgba(250,204,21,0.7)]"
          aria-label={`Personalizar ${combo.name} por ${formatMXN(unitPrice)}`}
        >
          <Plus size={18} strokeWidth={3} />
          Personalizar
        </motion.button>
      </div>
    </motion.article>
  );
}

/* ───────────────────────── Sección principal ───────────────────────── */

export default function FeaturedCombos({ combos, onCustomize }: FeaturedCombosProps) {
  return (
    <section aria-labelledby="featured-title" className="px-4 pb-6 pt-4">
      <div className="mb-6 flex items-end justify-between">
        <h2
          id="featured-title"
          className="font-['Plus_Jakarta_Sans','Outfit',sans-serif] text-[28px] font-black leading-none tracking-[-0.02em] text-white"
        >
          Los Más Pedidos
        </h2>
        <span className="rounded-full bg-[#16A34A]/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#4ADE80]">
          Elige y personaliza
        </span>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col gap-10 pt-4"
      >
        {combos.map((combo) => (
          <ComboHeroCard key={combo.id} combo={combo} onCustomize={onCustomize} />
        ))}
      </motion.div>
    </section>
  );
}