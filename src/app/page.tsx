'use client';

import { useCallback, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import MobileShell from '@/components/layout/MobileShell';
import CategoryTabs, { type CategoryId } from '@/components/layout/CategoryTabs';
import FeaturedCombos, {
  type FeaturedCombo,
  type FeaturedCustomizeSelection,
} from '@/components/menu/FeaturedCombos';
import { ProductList } from '@/components/menu/ProductList';
import ComboDrawer, {
  comboToDrawerItem,
  popcornToDrawerItem,
  type CartLineDraft,
  type ComboSource,
  type DrawerItem,
} from '@/components/customizer/ComboDrawer';
import type { PopcornSizeId } from '@/components/customizer/FlavorSelector';
import { StickyCartBar } from '@/components/checkout/StickyCartBar';
import { CheckoutTicket } from '@/components/checkout/CheckoutTicket';
import { CinepolisSplashScreen } from '@/components/ui/CinepolisSplashScreen';
import { menuSeed } from '@/data/menuSeed';
import { useOrderStore } from '@/store/useOrderStore';

type View = 'menu' | 'ticket';

export default function Page() {
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [category, setCategory] = useState<CategoryId>('combos');
  const [view, setView] = useState<View>('menu');
  const [drawerItem, setDrawerItem] = useState<DrawerItem | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const addItem = useOrderStore((state) => state.addItem);

  const handleEnterMenu = useCallback(() => {
    setShowSplash(false);
  }, []);

  const openDrawer = useCallback((item: DrawerItem) => {
    setDrawerItem(item);
    setDrawerOpen(true);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  // Tarjetas Hero: respeta el tamaño elegido (Jumbo / Para Llevar) en el Combo Cuates
  const handleFeaturedCustomize = useCallback(
    ({ combo, popcornSize }: FeaturedCustomizeSelection) => {
      openDrawer({ ...comboToDrawerItem(combo), defaultSizeId: popcornSize });
    },
    [openDrawer]
  );

  const handleSelectCombo = useCallback(
    (combo: ComboSource) => {
      openDrawer(comboToDrawerItem(combo));
    },
    [openDrawer]
  );

  const handleSelectPopcorn = useCallback(
    (sizeId: PopcornSizeId) => {
      openDrawer(popcornToDrawerItem(sizeId));
    },
    [openDrawer]
  );

  // Convierte lo que arma el drawer en un ítem del carrito
  const handleAddLine = useCallback(
    (line: CartLineDraft) => {
      addItem({
        productId: line.productId,
        name: line.ticketTitle,
        unitPrice: line.unitPrice,
        quantity: line.quantity,
        lines: line.ticketLines,
      });
    },
    [addItem]
  );

  const handleOpenTicket = useCallback(() => {
    setDrawerOpen(false);
    setView('ticket');
  }, []);

  const handleBackToMenu = useCallback(() => {
    setView('menu');
  }, []);

  const showFeatured = category === 'combos' || category === 'todos';

  return (
    <>
      <AnimatePresence>
        {showSplash && (
          <CinepolisSplashScreen
            key="cinepolis-splash"
            onEnterMenu={handleEnterMenu}
          />
        )}
      </AnimatePresence>

      <MobileShell onOpenTicket={handleOpenTicket}>
        <div className="flex flex-col gap-6">
          <CategoryTabs active={category} onChange={setCategory} />

          {showFeatured && (
            <FeaturedCombos
              combos={menuSeed.featuredCombos as FeaturedCombo[]}
              onCustomize={handleFeaturedCustomize}
            />
          )}

          <ProductList
            category={category}
            onSelectCombo={handleSelectCombo}
            onSelectPopcorn={handleSelectPopcorn}
          />
        </div>

        <ComboDrawer
          open={drawerOpen}
          item={drawerItem}
          onClose={handleCloseDrawer}
          onAdd={handleAddLine}
        />

        {view === 'menu' && <StickyCartBar onOpenTicket={handleOpenTicket} />}

        <AnimatePresence>
          {view === 'ticket' && (
            <CheckoutTicket key="checkout-ticket" onBack={handleBackToMenu} />
          )}
        </AnimatePresence>
      </MobileShell>
    </>
  );
}