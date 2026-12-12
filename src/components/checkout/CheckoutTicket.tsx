'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { selectItemCount, selectTotal, useOrderStore } from '@/store/useOrderStore';

interface CheckoutTicketProps {
  onBack: () => void;
}

const SPRING = { type: 'spring', stiffness: 380, damping: 28 } as const;

export function CheckoutTicket({ onBack }: CheckoutTicketProps) {
  const items = useOrderStore((state) => state.items);
  const total = useOrderStore(selectTotal);
  const count = useOrderStore(selectItemCount);
  const clearOrder = useOrderStore((state) => state.clearOrder);
  const [confirmClear, setConfirmClear] = useState(false);

  // Mantiene la pantalla encendida mientras el cajero captura el pedido
  useEffect(() => {
    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;

    const request = async () => {
      try {
        if ('wakeLock' in navigator) {
          const lock = await navigator.wakeLock.request('screen');
          if (cancelled) {
            void lock.release();
          } else {
            sentinel = lock;
          }
        }
      } catch {
        // El navegador puede rechazar el wake lock; no afecta el ticket
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') void request();
    };

    void request();
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      if (sentinel) void sentinel.release();
    };
  }, []);

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearOrder();
    setConfirmClear(false);
    onBack();
  };

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={SPRING}
      className="fixed inset-0 z-50 overflow-y-auto bg-white text-black"
    >
      <div className="mx-auto flex min-h-full w-full max-w-[480px] flex-col">
        <header className="sticky top-0 z-10 bg-black px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))]">
          <h1 className="text-center font-['Plus_Jakarta_Sans','Outfit',sans-serif] text-2xl font-black uppercase leading-tight tracking-[-0.02em] text-[#FACC15]">
            MUESTRA ESTA PANTALLA EN CAJA
          </h1>
          <p className="mt-1 text-center text-sm font-bold text-white">
            {count === 1 ? '1 producto' : `${count} productos`}
          </p>
        </header>

        <main className="flex-1 px-5 py-6">
          {items.length === 0 ? (
            <p className="py-16 text-center text-lg font-bold text-black/70">
              Tu pedido está vacío.
            </p>
          ) : (
            <ul className="flex flex-col">
              {items.map((item) => {
                const lineTotal = item.unitPrice * item.quantity;
                return (
                  <li
                    key={item.id}
                    className="border-b-2 border-dashed border-black/40 py-5 first:pt-0"
                  >
                    <p className="font-mono text-lg font-extrabold leading-snug">
                      {item.quantity}x {item.name} —{' '}
                      <span className="tabular-nums">${lineTotal}</span>
                    </p>
                    {item.quantity > 1 ? (
                      <p className="mt-1 font-mono text-sm font-bold tabular-nums text-black/70">
                        ${item.unitPrice} c/u
                      </p>
                    ) : null}
                    {item.lines.length > 0 ? (
                      <ul className="mt-3 flex flex-col gap-1.5">
                        {item.lines.map((line, index) => (
                          <li
                            key={`${item.id}-${index}`}
                            className="font-mono text-base font-bold leading-snug"
                          >
                            <span aria-hidden>• </span>
                            {line}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </main>

        <footer className="sticky bottom-0 bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          <div className="flex items-center justify-between rounded-[24px] bg-black px-5 py-4">
            <span className="font-['Plus_Jakarta_Sans','Outfit',sans-serif] text-lg font-black uppercase text-white">
              Total
            </span>
            <span className="font-['Plus_Jakarta_Sans','Outfit',sans-serif] text-4xl font-black tabular-nums text-[#FACC15]">
              ${total}
            </span>
          </div>

          <div className="mt-3 flex gap-3">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={onBack}
              className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full border-2 border-black bg-white text-base font-extrabold text-black"
            >
              <ArrowLeft size={20} strokeWidth={3} />
              Editar pedido
            </motion.button>
            {items.length > 0 ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleClear}
                className={`flex h-14 items-center justify-center gap-2 rounded-full px-5 text-base font-extrabold ${
                  confirmClear ? 'bg-[#D90479] text-white' : 'border-2 border-black/30 text-black'
                }`}
              >
                <Trash2 size={20} strokeWidth={2.5} />
                {confirmClear ? '¿Seguro?' : 'Vaciar'}
              </motion.button>
            ) : null}
          </div>
        </footer>
      </div>
    </motion.div>
  );
}

export default CheckoutTicket;