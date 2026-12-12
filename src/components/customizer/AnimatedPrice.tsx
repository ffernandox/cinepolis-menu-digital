'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface AnimatedPriceProps {
  value: number;
  prefix?: string;
  className?: string;
  /** Activa el destello amarillo al cambiar el precio */
  flash?: boolean;
}

const SPRING = { type: 'spring', stiffness: 380, damping: 28 } as const;

const digitVariants = {
  enter: (direction: number) => ({
    y: direction > 0 ? '100%' : '-100%',
    opacity: 0,
  }),
  center: { y: '0%', opacity: 1 },
  exit: (direction: number) => ({
    y: direction > 0 ? '-100%' : '100%',
    opacity: 0,
  }),
};

export default function AnimatedPrice({
  value,
  prefix = '$',
  className = '',
  flash = true,
}: AnimatedPriceProps) {
  const reduceMotion = useReducedMotion();

  // Estado en lugar de refs: se ajusta durante el render cuando cambia `value`
  const [previousValue, setPreviousValue] = useState(value);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [flashKey, setFlashKey] = useState(0);

  if (value !== previousValue) {
    // Sube = el dígito nuevo entra desde abajo; baja = entra desde arriba
    setDirection(value > previousValue ? 1 : -1);
    setFlashKey((key) => key + 1);
    setPreviousValue(value);
  }

  const rounded = Math.round(value);
  const text = rounded.toLocaleString('es-MX');
  const chars = text.split('');
  const motionDirection = reduceMotion ? 0 : direction;

  return (
    <span
      className={`relative inline-flex items-baseline font-extrabold tabular-nums ${className}`}
      style={{ fontVariantNumeric: 'tabular-nums' }}
      role="text"
      aria-live="polite"
      aria-label={`${prefix}${text}`}
    >
      {flash && !reduceMotion && flashKey > 0 && (
        <motion.span
          key={`flash-${flashKey}`}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-2 -inset-y-0.5 rounded-lg bg-[#FACC15] blur-md"
          initial={{ opacity: 0.55, scale: 0.9 }}
          animate={{ opacity: 0, scale: 1.15 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      )}

      <span aria-hidden="true" className="relative">
        {prefix}
      </span>

      <span aria-hidden="true" className="relative inline-flex">
        {chars.map((char, index) => {
          // Clave por posición desde la derecha: las unidades siempre conservan su "columna"
          const slotKey = `slot-${chars.length - index}`;
          const isDigit = /\d/.test(char);

          if (!isDigit) {
            return (
              <span key={slotKey} className="inline-block">
                {char}
              </span>
            );
          }

          return (
            <span
              key={slotKey}
              className="relative inline-flex overflow-hidden"
              style={{ height: '1.15em', lineHeight: '1.15em' }}
            >
              <AnimatePresence
                initial={false}
                mode="popLayout"
                custom={motionDirection}
              >
                <motion.span
                  key={char}
                  custom={motionDirection}
                  variants={digitVariants}
                  initial={reduceMotion ? false : 'enter'}
                  animate="center"
                  exit={reduceMotion ? undefined : 'exit'}
                  transition={SPRING}
                  className="inline-block"
                >
                  {char}
                </motion.span>
              </AnimatePresence>
            </span>
          );
        })}
      </span>
    </span>
  );
}