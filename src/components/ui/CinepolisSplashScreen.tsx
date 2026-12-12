'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowUpRight, Popcorn, Sparkles } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  Configuración de tiempos y paleta (adaptado de goride.tsx → Cinépolis)    */
/* -------------------------------------------------------------------------- */

const CINEPOLIS_THEME = {
  navyDeep: '#040F29',
  navyBrand: '#061B49',
  navyCard: '#0B2560',
  white: '#FFFFFF',
  accentYellow: '#FACC15',
  accentCyan: '#38BDF8',
  mutedText: '#93C5FD',
} as const;

const SPLASH_TIMING = {
  hold: 1.5,
  shrink: 0.75,
  fade: 0.4,
  tickerEvery: 2.6,
} as const;

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const TICKER_ITEMS = [
  { label: 'Dulcería Express', detail: 'Arma tu combo en segundos' },
  { label: 'Palomitas al gusto', detail: 'Mantequilla, Caramelo, Takis o Mix' },
  { label: 'Sin filas largas', detail: 'Muestra tu pantalla directo en caja' },
] as const;

/* -------------------------------------------------------------------------- */
/*  Hook de accesibilidad (prefers-reduced-motion)                            */
/* -------------------------------------------------------------------------- */

function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query]
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
}

/* -------------------------------------------------------------------------- */
/*  Logotipo vectorial Cinépolis (isotipo C + wordmark geométrico)            */
/* -------------------------------------------------------------------------- */

function CinepolisBrandMark({ className = '' }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center select-none ${className}`}>
      {/* Isotipo C dividido */}
      <svg
        viewBox="0 0 120 104"
        fill="none"
        aria-hidden="true"
        className="h-24 w-28 drop-shadow-[0_12px_28px_rgba(0,0,0,0.35)]"
      >
        {/* Arco superior de la C */}
        <path
          d="M93.5 23.5C84.3 13.4 71.1 7 56.4 7C30.4 7 9.1 26.8 6.6 52.1L34.7 54.8C36.1 43.3 45.8 34.5 57.6 34.5C64.4 34.5 70.5 37.4 74.7 42.1L93.5 23.5Z"
          fill={CINEPOLIS_THEME.white}
        />
        {/* Arco inferior de la C */}
        <path
          d="M34.5 59.5L6.4 58.2C8.1 84.3 29.8 104 56.4 104C71.3 104 84.7 97.4 93.9 87L74.8 68.7C70.6 73.5 64.4 76.5 57.6 76.5C45.3 76.5 35.3 67.1 34.5 59.5Z"
          fill={CINEPOLIS_THEME.white}
        />
      </svg>

      {/* Wordmark geométrico estilo "cinépolis" con corte en la "c" y tilde */}
      <div className="mt-1 flex items-baseline justify-center tracking-[-0.045em] text-white">
        <span className="relative inline-flex items-center text-[44px] font-extrabold leading-none">
          <span>c</span>
          {/* Corte característico de la letra c de Cinépolis */}
          <span
            aria-hidden="true"
            className="absolute left-0 top-[47%] h-[3px] w-[14px] bg-[#061B49]"
          />
        </span>
        <span className="text-[44px] font-extrabold leading-none">in</span>
        <span className="relative inline-block text-[44px] font-extrabold leading-none">
          e
          {/* Acento rectangular inclinado sobre la e */}
          <span
            aria-hidden="true"
            className="absolute -top-1.5 right-[3px] h-[5px] w-[11px] -rotate-[24deg] rounded-[1px] bg-white"
          />
        </span>
        <span className="text-[44px] font-extrabold leading-none">polis</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Props públicas                                                            */
/* -------------------------------------------------------------------------- */

export interface CinepolisSplashScreenProps {
  /** Se ejecuta cuando el usuario pulsa "Armar mi combo" o termina la transición. */
  onEnterMenu: () => void;
  /** Si es true, avanza automáticamente al menú tras la animación de entrada. */
  autoAdvance?: boolean;
  /** Fuerza reducción de movimiento si se desea controlar por prop. */
  reducedMotion?: boolean;
}

/* -------------------------------------------------------------------------- */
/*  Componente principal: CinepolisSplashScreen                               */
/* -------------------------------------------------------------------------- */

export function CinepolisSplashScreen({
  onEnterMenu,
  autoAdvance = false,
  reducedMotion,
}: CinepolisSplashScreenProps) {
  const systemReduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const shouldReduce = reducedMotion ?? systemReduced;

  const [phase, setPhase] = useState<'holding' | 'ready'>('holding');
  const [tickerIndex, setTickerIndex] = useState<number>(0);

  /* Secuencia de splash inspirada en SPLASH.hold + SPLASH.shrink */
  useEffect(() => {
    const holdMs = shouldReduce ? 350 : SPLASH_TIMING.hold * 1000;
    const timer = window.setTimeout(() => {
      setPhase('ready');
      if (autoAdvance) {
        const exitTimer = window.setTimeout(() => {
          onEnterMenu();
        }, SPLASH_TIMING.shrink * 1000);
        return () => window.clearTimeout(exitTimer);
      }
    }, holdMs);

    return () => window.clearTimeout(timer);
  }, [shouldReduce, autoAdvance, onEnterMenu]);

  /* Rotación del ticker en vivo (estilo goride live ticker) */
  useEffect(() => {
    if (shouldReduce) return;
    const interval = window.setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % TICKER_ITEMS.length);
    }, SPLASH_TIMING.tickerEvery * 1000);

    return () => window.clearInterval(interval);
  }, [shouldReduce]);

  const currentTicker = TICKER_ITEMS[tickerIndex];

  return (
    <MotionConfig reducedMotion={reducedMotion === undefined ? 'user' : reducedMotion ? 'always' : 'never'}>
      <motion.div
        key="cinepolis-splash"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, scale: shouldReduce ? 1 : 0.97 }}
        transition={{ duration: SPLASH_TIMING.fade, ease: EASE_OUT }}
        className="fixed inset-0 z-50 mx-auto flex min-h-dvh w-full max-w-[480px] flex-col justify-between overflow-hidden bg-[#061B49] px-6 py-10 text-white shadow-2xl"
      >
        {/* Resplandor radial sutil de sala de cine en el fondo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_24%,rgba(56,189,248,0.18),transparent_58%),radial-gradient(circle_at_50%_92%,rgba(250,204,21,0.12),transparent_50%)]"
        />

        {/* Barra superior: Live Ticker estilo GoRide */}
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="relative z-10 flex items-center justify-between"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0B2560]/90 px-3.5 py-1.5 backdrop-blur-md">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FACC15] opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#FACC15]" />
            </span>
            <AnimatePresence mode="wait">
              <motion.span
                key={currentTicker.label}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: EASE_OUT }}
                className="text-xs font-bold tracking-tight text-white"
              >
                {currentTicker.label}
                <span className="ml-1.5 font-semibold text-[#93C5FD]">
                  · {currentTicker.detail}
                </span>
              </motion.span>
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={onEnterMenu}
            className="rounded-full px-3 py-1.5 text-xs font-bold text-[#93C5FD] transition-colors hover:bg-white/10 hover:text-white"
          >
            Saltar
          </button>
        </motion.header>

        {/* Centro: Marca Cinépolis con escala tipo splash screen */}
        <main className="relative z-10 my-auto flex flex-col items-center text-center">
          <motion.div
            initial={shouldReduce ? { opacity: 0 } : { opacity: 0, scale: 0.88, y: 12 }}
            animate={
              phase === 'ready' && !shouldReduce
                ? { opacity: 1, scale: 0.94, y: -6 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            transition={{ duration: SPLASH_TIMING.shrink, ease: EASE_OUT }}
          >
            <CinepolisBrandMark />
          </motion.div>

          {/* Subtítulo y promesa de valor */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: phase === 'ready' ? 1 : 0.85, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2, ease: EASE_OUT }}
            className="mt-6 max-w-[300px] space-y-2"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#FACC15]">
              <Popcorn className="h-3.5 w-3.5" aria-hidden="true" />
              Dulcería Digital
            </span>
            <h1 className="text-2xl font-extrabold leading-tight tracking-[-0.03em] text-white">
              Tu combo listo antes de llegar a caja
            </h1>
            <p className="text-sm font-semibold leading-relaxed text-[#93C5FD]">
              Elige tamaño, combina sabores mitad y mitad y muestra tu orden al instante.
            </p>
          </motion.div>
        </main>

        {/* Pie: CTA estilo GoRide adaptado a Cinépolis */}
        <motion.footer
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.3, ease: EASE_OUT }}
          className="relative z-10 space-y-3"
        >
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={onEnterMenu}
            className="group relative flex h-15 w-full items-center justify-between overflow-hidden rounded-2xl bg-white p-2 pl-5 text-left text-[#061B49] shadow-[0_14px_34px_rgba(0,0,0,0.35)] transition-transform"
          >
            {/* Barrido amarillo en hover */}
            <span
              aria-hidden="true"
              className="absolute inset-0 origin-right scale-x-0 bg-[#FACC15] transition-transform duration-300 ease-out group-hover:scale-x-100"
            />

            <span className="relative z-10 flex flex-col">
              <span className="text-base font-extrabold tracking-[-0.02em] text-[#061B49]">
                Armar mi pedido
              </span>
              <span className="text-xs font-bold text-[#061B49]/70">
                Combos, palomitas y snacks
              </span>
            </span>

            <span className="relative z-10 flex h-11 w-11 items-center justify-center rounded-xl bg-[#061B49] text-white transition-colors group-hover:bg-[#040F29]">
              <ArrowUpRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </motion.button>

          <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#93C5FD]/80">
            <Sparkles className="h-3.5 w-3.5 text-[#FACC15]" aria-hidden="true" />
            <span>Precios actualizados · Sin registro necesario</span>
          </div>
        </motion.footer>
      </motion.div>
    </MotionConfig>
  );
}

export default CinepolisSplashScreen;