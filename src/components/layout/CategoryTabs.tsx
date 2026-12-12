"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

/* ───────────────────────── Tipos ───────────────────────── */

export type CategoryId = "combos" | "palomitas" | "snacks" | "todos";

export interface CategoryTab {
  id: CategoryId;
  label: string;
  emoji: string;
}

export const DEFAULT_CATEGORIES: CategoryTab[] = [
  { id: "combos", label: "Combos", emoji: "🔥" },
  { id: "palomitas", label: "Palomitas", emoji: "🍿" },
  { id: "snacks", label: "Snacks", emoji: "🌭" },
  { id: "todos", label: "Todos", emoji: "🎬" },
];

interface CategoryTabsProps {
  active: CategoryId;
  onChange: (id: CategoryId) => void;
  categories?: CategoryTab[];
}

const SPRING = { type: "spring", stiffness: 380, damping: 28 } as const;

/* ───────────────────────── Componente ───────────────────────── */

export default function CategoryTabs({
  active,
  onChange,
  categories = DEFAULT_CATEGORIES,
}: CategoryTabsProps) {
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Mantiene la pestaña activa visible cuando la barra hace scroll horizontal.
  useEffect(() => {
    const node = buttonRefs.current[active];
    if (node) {
      node.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [active]);

  return (
    <nav
      aria-label="Categorías del menú"
      className="sticky top-0 z-30 border-b border-white/10 bg-[#0A0E1A]/90 backdrop-blur-md"
    >
      <div
        role="tablist"
        className="flex gap-2 overflow-x-auto px-4 py-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((category) => {
          const isActive = category.id === active;
          return (
            <motion.button
              key={category.id}
              ref={(el) => {
                buttonRefs.current[category.id] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              whileTap={{ scale: 0.96 }}
              transition={SPRING}
              onClick={() => onChange(category.id)}
              className={`relative shrink-0 rounded-full px-4 py-2.5 text-[14px] font-extrabold tracking-tight transition-colors ${
                isActive ? "text-[#090D16]" : "bg-[#141B2D] text-[#94A3B8]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="category-pill"
                  transition={SPRING}
                  className="absolute inset-0 rounded-full bg-[#FACC15] shadow-[0_6px_18px_-4px_rgba(250,204,21,0.65)]"
                />
              )}
              <span className="relative flex items-center gap-1.5">
                <span aria-hidden>{category.emoji}</span>
                {category.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}