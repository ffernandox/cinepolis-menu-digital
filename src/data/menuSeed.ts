import type {
  DrinkFlavor,
  Extra,
  MenuSeed,
} from '@/types/menu';

export const menuSeed: MenuSeed = {
  featuredCombos: [
    {
      id: 'combo-cuates',
      name: 'Combo Cuates',
      tag: '🔥 EL MÁS PEDIDO',
      basePrice: 267,
      themeColor: 'magenta',
      description: 'Ideal para compartir entre 2 personas',
      items: [
        {
          type: 'popcorn',
          label: '1 Palomitas',
          defaultSize: 'Jumbo',
          canUpgradeToTakeaway: true,
          takeawayUpgradePrice: 13,
        },
        { type: 'drink', label: '2 Refrescos Jumbo (1.182 ml c/u)', count: 2 },
      ],
    },
    {
      id: 'combo-clasico',
      name: 'Combo Clásico',
      tag: '⭐ FAVORITO',
      basePrice: 261,
      themeColor: 'blue',
      description: 'El combo tradicional completo',
      items: [
        {
          type: 'popcorn',
          label: '1 Palomitas',
          defaultSize: 'Jumbo',
          canUpgradeToTakeaway: true,
          takeawayUpgradePrice: 13,
        },
        { type: 'drink', label: '1 Refresco Jumbo', count: 1 },
        { type: 'food', label: '1 Hot Dog Jumbo', count: 1 },
      ],
    },
    {
      id: 'combo-nachos-pareja',
      name: 'Combo Nachos en Pareja',
      tag: '🧀 PARA COMPARTIR',
      basePrice: 354,
      themeColor: 'purple',
      description: 'Palomitas, nachos y dos bebidas grandes',
      items: [
        {
          type: 'popcorn',
          label: '1 Palomitas',
          defaultSize: 'Jumbo',
          canUpgradeToTakeaway: true,
          takeawayUpgradePrice: 13,
        },
        { type: 'food', label: '1 Nachos Grandes (210 gr)', count: 1 },
        { type: 'drink', label: '2 Refrescos Jumbo', count: 2 },
      ],
    },
    {
      id: 'combo-icee',
      name: 'Combo ICEE',
      tag: '🧊 REFRESCANTE',
      basePrice: 329,
      themeColor: 'cyan',
      description: 'Palomitas Jumbo con dos ICEE y dulce',
      items: [
        {
          type: 'popcorn',
          label: '1 Palomitas',
          defaultSize: 'Jumbo',
          canUpgradeToTakeaway: true,
          takeawayUpgradePrice: 13,
        },
        { type: 'icee', label: '2 ICEE Grandes', count: 2 },
        { type: 'candy', label: '1 Skwinkles Salsagheti', count: 1 },
      ],
    },
  ],
  otherCombos: [
    {
      id: 'combo-nachos-ind',
      name: 'Combo Nachos Individual',
      basePrice: 274,
      summary: '1 Palomitas Jumbo + 1 Refresco Jumbo + 1 Nachos Grandes',
    },
    {
      id: 'combo-junior',
      name: 'Combo Junior',
      basePrice: 182,
      summary: '1 Palomitas Junior + 1 Skwinkles Salsagheti + 1 Refresco Mediano',
    },
    {
      id: 'maxicombo-mix',
      name: 'MaxiCombo Mix',
      basePrice: 426,
      summary:
        '1 Palomitas Jumbo + 2 Refrescos Jumbo + 1 Nachos Grandes + 1 Hot Dog Jumbo',
    },
    {
      id: 'maxicombo-familiar',
      name: 'MaxiCombo Familiar',
      basePrice: 499,
      summary: '2 Palomitas Jumbo + 3 Refrescos Jumbo + 1 Skwinkles Chunks',
    },
    {
      id: 'maxicombo-micha',
      name: 'MaxiCombo Micha Mix',
      basePrice: 512,
      summary:
        '1 Palomitas Jumbo + 2 Refrescos Jumbo + 1 Nachos Grandes + 1 Helado Micha + 1 Hot Dog Jumbo',
    },
  ],
  popcornPricing: {
    sizes: [
      {
        id: 'para-llevar',
        name: 'Para Llevar',
        weight: '360 gr',
        basePrice: 115,
        flavorUpgradeCost: 25,
      },
      {
        id: 'jumbo',
        name: 'Jumbo',
        weight: '203 gr',
        basePrice: 102,
        flavorUpgradeCost: 25,
      },
      {
        id: 'grandes',
        name: 'Grandes',
        weight: '127 gr',
        basePrice: 92,
        flavorUpgradeCost: 20,
      },
      {
        id: 'medianas',
        name: 'Medianas',
        weight: '116 gr',
        basePrice: 84,
        flavorUpgradeCost: 20,
      },
      {
        id: 'chicas',
        name: 'Chicas',
        weight: '82 gr',
        basePrice: 77,
        flavorUpgradeCost: 15,
      },
    ],
    flavors: [
      { id: 'mantequilla', name: 'Mantequilla', isPremium: false },
      { id: 'caramelo', name: 'Caramelo', isPremium: true },
      { id: 'takis', name: 'Takis', isPremium: true },
      { id: 'doritos', name: 'Doritos', isPremium: true },
      { id: 'cheetos-mix', name: 'Cheetos Mix', isPremium: true },
    ],
  },
  snacks: [
    { id: 'hotdog-jumbo', name: 'Hot Dog Jumbo', price: 84 },
    { id: 'hotdog-chico', name: 'Hot Dog Chico', price: 72 },
    { id: 'nachos-clasicos-gde', name: 'Nachos Clásicos Grandes (210 gr)', price: 95 },
    { id: 'nachos-clasicos-ch', name: 'Nachos Clásicos Chicos (120 gr)', price: 80 },
    { id: 'nachos-mix-gde', name: 'Nachos Mix Grandes (210 gr)', price: 108 },
    { id: 'nachos-doritos-gde', name: 'Nachos Doritos Grandes (170 gr)', price: 115 },
    {
      id: 'papas-fritas',
      name: 'Papas Fritas Naturales / Adobadas (115 gr)',
      price: 62,
    },
  ],
};

/** Agrandado de Jumbo a Para Llevar en combos elegibles. */
export const TAKEAWAY_UPGRADE_PRICE = 13;

/** Combos con 1 Palomitas Jumbo que pueden agrandarse a Para Llevar. */
export const TAKEAWAY_ELIGIBLE_COMBO_IDS: readonly string[] = [
  'combo-cuates',
  'combo-clasico',
  'combo-nachos-pareja',
  'combo-nachos-ind',
  'combo-icee',
];

/** Sabores de refresco sin costo extra. */
export const DRINK_FLAVORS: readonly DrinkFlavor[] = [
  { id: 'coca-cola', name: 'Coca-Cola' },
  { id: 'coca-cola-sin-azucar', name: 'Coca-Cola Sin Azúcar' },
  { id: 'sprite', name: 'Sprite' },
  { id: 'fanta', name: 'Fanta' },
  { id: 'sidral-mundet', name: 'Sidral Mundet' },
  { id: 'fuze-tea', name: 'Fuze Tea' },
  { id: 'valle-frut', name: 'Valle Frut' },
];

/** Extras disponibles (Snacks e ICEE). */
export const EXTRAS: readonly Extra[] = [
  { id: 'extra-queso', name: 'Extra Queso (85 gr)', price: 22 },
  { id: 'extra-guacamole', name: 'Extra Guacamole (85 gr)', price: 27 },
  { id: 'topping-icee', name: 'Topping en ICEE', price: 15 },
];