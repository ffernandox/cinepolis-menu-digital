'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, Ticket } from 'lucide-react';
import { selectItemCount, selectTotal, useOrderStore } from '@/store/useOrderStore';

interface StickyCartBarProps {
  onOpenTicket: () => void;
}

const SPRING = { type: 'spring', stiffness: 380, damping: 28 } as const;

export function StickyCartBar({ onOpenTicket }: StickyCartBarProps) {
  const rawCount = useOrderStore(selectItemCount);
  const rawTotal = useOrderStore(selectTotal);
  const hasHydrated = useOrderStore((state) => state.hasHydrated);

  const count = hasHydrated ? rawCount : 0;
  const total = hasHydrated ? rawTotal : 0;

  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          key="sticky-cart-bar"
          initial={{ y: 96, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 96, opacity: 0 }}
          transition={SPRING}
          className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[480px] px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
        >
          <div className="flex items-center gap-3 rounded-[28px] border border-white/15 bg-[#141B2D]/70 p-3 pl-4 shadow-[0_16px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1E2942] text-white">
              <ShoppingBag size={22} />
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={count}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={SPRING}
                  className="absolute -right-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-[#D90479] px-1.5 text-xs font-extrabold tabular-nums text-white"
                >
                  {count}
                </motion.span>
              </AnimatePresence>
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#94A3B8]">
                {count === 1 ? '1 producto' : `${count} productos`}
              </p>
              <div className="relative h-7 overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.p
                    key={total}
                    initial={{ y: 22, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -22, opacity: 0 }}
                    transition={SPRING}
                    className="font-['Plus_Jakarta_Sans','Outfit',sans-serif] text-xl font-extrabold leading-7 tabular-nums text-white"
                  >
                    ${total}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={onOpenTicket}
              className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#FACC15] px-5 font-['Plus_Jakarta_Sans','Outfit',sans-serif] text-sm font-extrabold text-[#090D16]"
            >
              <Ticket size={18} strokeWidth={2.5} />
              Ver ticket
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default StickyCartBar;