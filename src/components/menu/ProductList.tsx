'use client';

import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { motion, type Variants } from 'framer-motion';
import { Check, Plus, Popcorn, Utensils } from 'lucide-react';
import { menuSeed } from '@/data/menuSeed';
import { useOrderStore } from '@/store/useOrderStore';
import type { CategoryId } from '@/components/layout/CategoryTabs';
import type { ComboSource } from '@/components/customizer/ComboDrawer';
import type { PopcornSizeId } from '@/components/customizer/FlavorSelector';

interface ProductListProps {
  category: CategoryId;
  onSelectCombo: (combo: ComboSource) => void;
  onSelectPopcorn: (sizeId: PopcornSizeId) => void;
}

const SPRING = { type: 'spring', stiffness: 380, damping: 28 } as const;

const containerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: SPRING },
};

const ACCENTS = ['#D90479', '#1D4ED8', '#6D28D9', '#16A34A', '#FACC15'] as const;

const formatPrice = (value: number) => `$${value}`;

function SectionTitle({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-3 mt-2 px-1">
      <h2 className="font-['Plus_Jakarta_Sans','Outfit',sans-serif] text-2xl font-black tracking-[-0.02em] text-white">
        {children}
      </h2>
      {hint ? <p className="mt-1 text-sm font-medium text-[#94A3B8]">{hint}</p> : null}
    </div>
  );
}

/* ------------------------------ Combos ------------------------------ */

interface ComboCardProps {
  combo: ComboSource;
  accent: string;
  onSelect: (combo: ComboSource) => void;
}

const ComboCard = memo(function ComboCard({ combo, accent, onSelect }: ComboCardProps) {
  const summary = combo.summary ?? combo.description ?? '';
  const parts = summary ? summary.split(' + ') : [];

  return (
    <motion.button
      type="button"
      variants={itemVariants}
      whileTap={{ scale: 0.96 }}
      onClick={() => onSelect(combo)}
      aria-label={`${combo.name}: ${summary}. ${formatPrice(combo.basePrice)}. Personalizar`}
      className="relative w-full overflow-hidden rounded-[28px] border border-white/15 bg-[#141B2D] p-5 text-left"
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-2"
        style={{ backgroundColor: accent }}
      />
      <div className="flex items-start justify-between gap-4 pl-2">
        <div className="min-w-0 flex-1">
          <h3 className="font-['Plus_Jakarta_Sans','Outfit',sans-serif] text-xl font-black leading-tight tracking-[-0.02em] text-white">
            {combo.name}
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {parts.map((part) => (
              <span
                key={part}
                className="rounded-full border border-white/10 bg-[#1E2942] px-3 py-1 text-xs font-semibold text-[#E2E8F0]"
              >
                {part}
              </span>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-3">
          <span className="font-['Plus_Jakarta_Sans','Outfit',sans-serif] text-2xl font-extrabold tabular-nums text-[#FACC15]">
            {formatPrice(combo.basePrice)}
          </span>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FACC15] text-[#090D16]">
            <Plus size={22} strokeWidth={3} />
          </span>
        </div>
      </div>
    </motion.button>
  );
});

/* ------------------------------ Palomitas ------------------------------ */

interface PopcornCardProps {
  id: PopcornSizeId;
  name: string;
  weight: string;
  basePrice: number;
  flavorUpgradeCost: number;
  premiumFlavors: string[];
  onSelect: (sizeId: PopcornSizeId) => void;
}

const PopcornCard = memo(function PopcornCard({
  id,
  name,
  weight,
  basePrice,
  flavorUpgradeCost,
  premiumFlavors,
  onSelect,
}: PopcornCardProps) {
  return (
    <motion.button
      type="button"
      variants={itemVariants}
      whileTap={{ scale: 0.96 }}
      onClick={() => onSelect(id)}
      aria-label={`Palomitas ${name} ${weight}. ${formatPrice(basePrice)}. Personalizar`}
      className="w-full rounded-[28px] border border-white/15 bg-[#141B2D] p-5 text-left"
    >
      <div className="flex items-center gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#1D4ED8] text-white">
          <Popcorn size={28} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-['Plus_Jakarta_Sans','Outfit',sans-serif] text-lg font-black tracking-[-0.02em] text-white">
            Palomitas {name}
          </h3>
          <p className="text-sm font-semibold text-[#94A3B8]">{weight}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <span className="font-['Plus_Jakarta_Sans','Outfit',sans-serif] text-2xl font-extrabold tabular-nums text-[#FACC15]">
            {formatPrice(basePrice)}
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FACC15] text-[#090D16]">
            <Plus size={20} strokeWidth={3} />
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[#16A34A]/20 px-3 py-1 text-xs font-bold text-[#4ADE80]">
          Mantequilla · Incluido +$0
        </span>
        <span className="rounded-full bg-[#D90479]/20 px-3 py-1 text-xs font-bold text-[#F472B6]">
          {premiumFlavors.join(' · ')} · +{formatPrice(flavorUpgradeCost)}
        </span>
      </div>
    </motion.button>
  );
});

/* ------------------------------ Snacks ------------------------------ */

interface SnackRowProps {
  id: string;
  name: string;
  price: number;
}

const SnackRow = memo(function SnackRow({ id, name, price }: SnackRowProps) {
  const addItem = useOrderStore((state) => state.addItem);
  const [justAdded, setJustAdded] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleAdd = useCallback(() => {
    addItem({
      productId: id,
      name: name.toUpperCase(),
      unitPrice: price,
      lines: [],
    });
    setJustAdded(true);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setJustAdded(false), 900);
  }, [addItem, id, name, price]);

  return (
    <motion.div
      variants={itemVariants}
      className="flex items-center gap-4 rounded-[24px] border border-white/15 bg-[#141B2D] p-4"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#6D28D9] text-white">
        <Utensils size={22} />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-base font-bold leading-snug text-white">{name}</h3>
        <p className="mt-0.5 font-['Plus_Jakarta_Sans','Outfit',sans-serif] text-lg font-extrabold tabular-nums text-[#FACC15]">
          {formatPrice(price)}
        </p>
      </div>
      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        onClick={handleAdd}
        aria-label={`Agregar ${name} al pedido`}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FACC15] text-[#090D16]"
        animate={{ backgroundColor: justAdded ? '#16A34A' : '#FACC15' }}
        transition={SPRING}
      >
        {justAdded ? (
          <Check size={22} strokeWidth={3} className="text-white" />
        ) : (
          <Plus size={22} strokeWidth={3} />
        )}
      </motion.button>
    </motion.div>
  );
});

/* ------------------------------ Lista principal ------------------------------ */

export function ProductList({ category, onSelectCombo, onSelectPopcorn }: ProductListProps) {
  const { otherCombos, popcornPricing, snacks } = menuSeed;

  const premiumFlavors = popcornPricing.flavors
    .filter((flavor) => flavor.isPremium)
    .map((flavor) => flavor.name);

  const showCombos = category === 'combos' || category === 'todos';
  const showPopcorn = category === 'palomitas' || category === 'todos';
  const showSnacks = category === 'snacks' || category === 'todos';

  return (
    <div className="flex flex-col gap-8">
      {showCombos && (
        <motion.section
          key="section-combos"
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="flex flex-col gap-3"
        >
          <SectionTitle hint="Toca un combo para elegir tamaño, sabor y bebidas">
            Más combos
          </SectionTitle>
          {otherCombos.map((combo, index) => (
            <ComboCard
              key={combo.id}
              combo={combo}
              accent={ACCENTS[index % ACCENTS.length]}
              onSelect={onSelectCombo}
            />
          ))}
        </motion.section>
      )}

      {showPopcorn && (
        <motion.section
          key="section-palomitas"
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="flex flex-col gap-3"
        >
          <SectionTitle hint="Mantequilla sin cargo. Cambiar de sabor o hacer mitad y mitad suma según el tamaño">
            Palomitas
          </SectionTitle>
          {popcornPricing.sizes.map((size) => (
            <PopcornCard
              key={size.id}
              id={size.id as PopcornSizeId}
              name={size.name}
              weight={size.weight}
              basePrice={size.basePrice}
              flavorUpgradeCost={size.flavorUpgradeCost}
              premiumFlavors={premiumFlavors}
              onSelect={onSelectPopcorn}
            />
          ))}
        </motion.section>
      )}

      {showSnacks && (
        <motion.section
          key="section-snacks"
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="flex flex-col gap-3"
        >
          <SectionTitle hint="Toca + para agregar al pedido">Snacks</SectionTitle>
          {snacks.map((snack) => (
            <SnackRow key={snack.id} id={snack.id} name={snack.name} price={snack.price} />
          ))}
        </motion.section>
      )}
    </div>
  );
}

export default ProductList;