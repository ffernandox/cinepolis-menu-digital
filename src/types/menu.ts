export type CategoryId = 'todos' | 'combos' | 'palomitas' | 'snacks' | 'coffee';

export type ThemeColor = 'magenta' | 'blue' | 'purple' | 'cyan';

export type PopcornSizeId =
  | 'para-llevar'
  | 'jumbo'
  | 'grandes'
  | 'medianas'
  | 'chicas';

/** Tamaños que un combo elegible puede usar (Jumbo estándar o agrandado). */
export type ComboPopcornSizeId = Extract<PopcornSizeId, 'jumbo' | 'para-llevar'>;

export type CustomizerTarget =
  | { type: 'combo'; id: string; initialSize?: ComboPopcornSizeId }
  | { type: 'popcorn'; id: PopcornSizeId };

export type FlavorId =
  | 'mantequilla'
  | 'caramelo'
  | 'takis'
  | 'doritos'
  | 'cheetos-mix';

export type DrinkFlavorId =
  | 'coca-cola'
  | 'coca-cola-sin-azucar'
  | 'sprite'
  | 'fanta'
  | 'sidral-mundet'
  | 'fuze-tea'
  | 'valle-frut';

export type ComboItemType = 'popcorn' | 'drink' | 'food' | 'icee' | 'candy';

export type ExtraId = 'extra-queso' | 'extra-guacamole' | 'topping-icee';

export interface ComboItem {
  type: ComboItemType;
  label: string;
  count?: number;
  defaultSize?: 'Jumbo';
  canUpgradeToTakeaway?: boolean;
  takeawayUpgradePrice?: number;
}

export interface FeaturedCombo {
  id: string;
  name: string;
  tag: string;
  basePrice: number;
  themeColor: ThemeColor;
  description: string;
  items: ComboItem[];
}

export interface OtherCombo {
  id: string;
  name: string;
  basePrice: number;
  summary: string;
}

export interface PopcornSize {
  id: PopcornSizeId;
  name: string;
  weight: string;
  basePrice: number;
  flavorUpgradeCost: number;
}

export interface PopcornFlavor {
  id: FlavorId;
  name: string;
  isPremium: boolean;
}

export interface PopcornPricing {
  sizes: PopcornSize[];
  flavors: PopcornFlavor[];
}

export interface Snack {
  id: string;
  name: string;
  price: number;
}

export interface DrinkFlavor {
  id: DrinkFlavorId;
  name: string;
}

export interface Extra {
  id: ExtraId;
  name: string;
  price: number;
}

export interface MenuSeed {
  featuredCombos: FeaturedCombo[];
  otherCombos: OtherCombo[];
  popcornPricing: PopcornPricing;
  snacks: Snack[];
}

/** Referencia mínima para buscar el precio base de cualquier combo. */
export interface ComboReference {
  id: string;
  name: string;
  basePrice: number;
}

/* ------------------------------------------------------------------ */
/* Selecciones del usuario                                             */
/* ------------------------------------------------------------------ */

export interface PopcornFlavorSelection {
  mode: 'single' | 'half';
  primary: FlavorId;
  secondary?: FlavorId;
}

export interface DrinkSelection {
  slot: number;
  flavor: DrinkFlavorId;
}

export interface ExtraSelection {
  extraId: ExtraId;
  quantity: number;
}

/* ------------------------------------------------------------------ */
/* Carrito (compatible con UI actual y cálculos de utils/pricing.ts)   */
/* ------------------------------------------------------------------ */

export type CartItemKind = 'combo' | 'popcorn' | 'snack';

export interface CartItem {
  id: string;
  cartId?: string;
  kind: CartItemKind;
  productId: string;
  name: string;
  quantity: number;
  /** Precio de una sola unidad con todos sus cargos incluidos. */
  unitPrice: number;
  popcornSizeId?: PopcornSizeId;
  popcornSizeName?: string;
  flavorMode?: 'single' | 'half';
  flavors?: string[];
  drinks?: string[];
  /** Propiedades heredadas para compatibilidad con src/utils/pricing.ts */
  comboId?: string;
  popcornSize?: ComboPopcornSizeId;
  flavor?: PopcornFlavorSelection;
  sizeId?: PopcornSizeId;
  snackId?: string;
  extras?: ExtraSelection[];
}

/* ------------------------------------------------------------------ */
/* Resultados de cálculo                                               */
/* ------------------------------------------------------------------ */

export interface PriceBreakdown {
  base: number;
  takeawayCharge: number;
  flavorCharge: number;
  extrasCharge: number;
  total: number;
}

export interface ComboPriceInput {
  comboId: string;
  popcornSize: ComboPopcornSizeId;
  flavor: PopcornFlavorSelection;
  extras?: ExtraSelection[];
}

export interface PopcornPriceInput {
  sizeId: PopcornSizeId;
  flavor: PopcornFlavorSelection;
  extras?: ExtraSelection[];
}

export interface SnackPriceInput {
  snackId: string;
  extras?: ExtraSelection[];
}