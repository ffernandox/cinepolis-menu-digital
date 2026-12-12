import {
  EXTRAS,
  TAKEAWAY_ELIGIBLE_COMBO_IDS,
  TAKEAWAY_UPGRADE_PRICE,
  menuSeed,
} from '@/data/menuSeed';
import type {
  CartItem,
  ComboPopcornSizeId,
  ComboPriceInput,
  ComboReference,
  ExtraSelection,
  FlavorId,
  PopcornFlavorSelection,
  PopcornPriceInput,
  PopcornSize,
  PopcornSizeId,
  PriceBreakdown,
  Snack,
  SnackPriceInput,
} from '@/types/menu';

/* ------------------------------------------------------------------ */
/* Búsquedas                                                           */
/* ------------------------------------------------------------------ */

export function getPopcornSize(sizeId: PopcornSizeId): PopcornSize {
  const size = menuSeed.popcornPricing.sizes.find((s) => s.id === sizeId);
  if (!size) {
    throw new Error(`Tamaño de palomitas desconocido: ${sizeId}`);
  }
  return size;
}

export function getComboReference(comboId: string): ComboReference {
  const featured = menuSeed.featuredCombos.find((c) => c.id === comboId);
  if (featured) {
    return { id: featured.id, name: featured.name, basePrice: featured.basePrice };
  }
  const other = menuSeed.otherCombos.find((c) => c.id === comboId);
  if (other) {
    return { id: other.id, name: other.name, basePrice: other.basePrice };
  }
  throw new Error(`Combo desconocido: ${comboId}`);
}

export function getSnack(snackId: string): Snack {
  const snack = menuSeed.snacks.find((s) => s.id === snackId);
  if (!snack) {
    throw new Error(`Snack desconocido: ${snackId}`);
  }
  return snack;
}

export function isPremiumFlavor(flavorId: FlavorId): boolean {
  const flavor = menuSeed.popcornPricing.flavors.find((f) => f.id === flavorId);
  if (!flavor) {
    throw new Error(`Sabor desconocido: ${flavorId}`);
  }
  return flavor.isPremium;
}

export function isTakeawayEligible(comboId: string): boolean {
  return TAKEAWAY_ELIGIBLE_COMBO_IDS.includes(comboId);
}

/* ------------------------------------------------------------------ */
/* Cargos                                                              */
/* ------------------------------------------------------------------ */

/**
- Cargo por sabor según el tamaño efectivo de las palomitas.
- - Mantequilla (o mitad y mitad solo de Mantequilla): +$0
- - Si al menos un sabor (o una mitad) es especial: +flavorUpgradeCost del tamaño
 */
export function getFlavorCharge(
  sizeId: PopcornSizeId,
  flavor: PopcornFlavorSelection,
): number {
  const flavors: FlavorId[] =
    flavor.mode === 'half'
      ? [flavor.primary, flavor.secondary ?? flavor.primary]
      : [flavor.primary];

  const hasPremium = flavors.some((id) => isPremiumFlavor(id));
  return hasPremium ? getPopcornSize(sizeId).flavorUpgradeCost : 0;
}

/**
- Cargo por agrandar de Jumbo a Para Llevar (+$13) en combos elegibles.
- Lanza error si se pide Para Llevar en un combo no elegible.
 */
export function getTakeawayCharge(
  comboId: string,
  popcornSize: ComboPopcornSizeId,
): number {
  if (popcornSize !== 'para-llevar') return 0;
  if (!isTakeawayEligible(comboId)) {
    throw new Error(`El combo ${comboId} no permite agrandar a Para Llevar`);
  }
  return TAKEAWAY_UPGRADE_PRICE;
}

export function getExtrasCharge(extras: ExtraSelection[] = []): number {
  return extras.reduce((total, selection) => {
    const extra = EXTRAS.find((e) => e.id === selection.extraId);
    if (!extra) {
      throw new Error(`Extra desconocido: ${selection.extraId}`);
    }
    return total + extra.price * selection.quantity;
  }, 0);
}

/* ------------------------------------------------------------------ */
/* Cálculo de precios                                                  */
/* ------------------------------------------------------------------ */

export function calculateComboPrice(input: ComboPriceInput): PriceBreakdown {
  const combo = getComboReference(input.comboId);
  const takeawayCharge = getTakeawayCharge(input.comboId, input.popcornSize);
  const flavorCharge = getFlavorCharge(input.popcornSize, input.flavor);
  const extrasCharge = getExtrasCharge(input.extras);

  return {
    base: combo.basePrice,
    takeawayCharge,
    flavorCharge,
    extrasCharge,
    total: combo.basePrice + takeawayCharge + flavorCharge + extrasCharge,
  };
}

export function calculatePopcornPrice(input: PopcornPriceInput): PriceBreakdown {
  const size = getPopcornSize(input.sizeId);
  const flavorCharge = getFlavorCharge(input.sizeId, input.flavor);
  const extrasCharge = getExtrasCharge(input.extras);

  return {
    base: size.basePrice,
    takeawayCharge: 0,
    flavorCharge,
    extrasCharge,
    total: size.basePrice + flavorCharge + extrasCharge,
  };
}

export function calculateSnackPrice(input: SnackPriceInput): PriceBreakdown {
  const snack = getSnack(input.snackId);
  const extrasCharge = getExtrasCharge(input.extras);

  return {
    base: snack.price,
    takeawayCharge: 0,
    flavorCharge: 0,
    extrasCharge,
    total: snack.price + extrasCharge,
  };
}

/** Precio de UNA unidad del ítem del carrito, recalculado desde sus selecciones. */
export function calculateCartItemUnitPrice(item: CartItem): number {
  switch (item.kind) {
    case 'combo':
      return calculateComboPrice({
        comboId: item.comboId ?? item.productId,
        popcornSize:
          item.popcornSize ??
          (item.popcornSizeId === 'para-llevar' ? 'para-llevar' : 'jumbo'),
        flavor: item.flavor ?? { mode: 'single', primary: 'mantequilla' },
        extras: item.extras,
      }).total;
    case 'popcorn':
      return calculatePopcornPrice({
        sizeId: item.sizeId ?? item.popcornSizeId ?? 'jumbo',
        flavor: item.flavor ?? { mode: 'single', primary: 'mantequilla' },
        extras: item.extras,
      }).total;
    case 'snack':
      return calculateSnackPrice({
        snackId: item.snackId ?? item.productId,
        extras: item.extras,
      }).total;
  }
}

export function calculateLineTotal(item: CartItem): number {
  return calculateCartItemUnitPrice(item) * item.quantity;
}

export function calculateOrderTotal(items: CartItem[]): number {
  return items.reduce((total, item) => total + calculateLineTotal(item), 0);
}

/* ------------------------------------------------------------------ */
/* Formato                                                             */
/* ------------------------------------------------------------------ */

export function formatPrice(amount: number): string {
  return `$${amount}`;
}