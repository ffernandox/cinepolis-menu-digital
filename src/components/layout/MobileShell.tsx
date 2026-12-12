'use client';

import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Popcorn, Ticket } from 'lucide-react';
import { selectItemCount, useOrderStore } from '../../store/useOrderStore';

interface MobileShellProps {
  children: ReactNode;
  onOpenTicket: () => void;
  title?: string;
  subtitle?: string;
}

const SPRING = { type: 'spring', stiffness: 380, damping: 28 } as const;

export default function MobileShell({
  children,
  onOpenTicket,
  title = 'Cinépolis Express',
  subtitle = 'Dulcería',
}: MobileShellProps) {
  const itemCount = useOrderStore(selectItemCount);
  const hasHydrated = useOrderStore((state) => state.hasHydrated);
  const visibleCount = hasHydrated ? itemCount : 0;
  const isEmpty = visibleCount === 0;

  return (
    <div className="min-h-dvh w-full bg-[#0A0E1A] text-white">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-[#0A0E1A] md:border-x md:border-white/10 md:shadow-[0_0_80px_rgba(29,78,216,0.18)]">
        <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-white/10 bg-[#0A0E1A]/85 px-4 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <motion.div
              whileTap={{ scale: 0.96 }}
              transition={SPRING}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-br from-[#1D4ED8] to-[#0F2C67] shadow-lg shadow-[#1D4ED8]/30"
            >
              <Popcorn className="h-6 w-6 text-[#FACC15]" strokeWidth={2.4} />
            </motion.div>
            <div className="leading-none">
              <h1 className="text-lg font-black tracking-[-0.02em] text-white">
                {title}
              </h1>
              <p className="mt-1 text-xs font-semibold text-[#94A3B8]">{subtitle}</p>
            </div>
          </div>

          <motion.button
            type="button"
            onClick={onOpenTicket}
            disabled={isEmpty}
            whileTap={isEmpty ? undefined : { scale: 0.96 }}
            transition={SPRING}
            aria-label={
              isEmpty
                ? 'Ticket vacío'
                : `Ver ticket para caja, ${visibleCount} productos`
            }
            className={`relative flex h-11 items-center gap-2 rounded-full px-4 text-sm font-extrabold transition-colors ${
              isEmpty
                ? 'cursor-not-allowed border border-white/10 bg-[#141B2D] text-[#94A3B8]'
                : 'bg-[#FACC15] text-[#090D16] shadow-lg shadow-[#FACC15]/25'
            }`}
          >
            <Ticket className="h-5 w-5" strokeWidth={2.4} />
            <span>Ver ticket</span>

            <AnimatePresence>
              {!isEmpty && (
                <motion.span
                  key="badge"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={SPRING}
                  className="absolute -right-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-[#0A0E1A] bg-[#D90479] px-1.5 text-xs font-black tabular-nums text-white"
                >
                  {visibleCount}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </header>

        <main className="flex-1 px-4 pb-28 pt-4">{children}</main>
      </div>
    </div>
  );
}