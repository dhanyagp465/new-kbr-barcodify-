const TRANSLATIONS: Record<string, string> = {
  // French
  'sucre': 'Sugar',
  'eau': 'Water',
  'sel': 'Salt',
  'huile de palme': 'Palm Oil',
  'farine de blé': 'Wheat Flour',
  'lait': 'Milk',
  'oeufs': 'Eggs',
  'beurre': 'Butter',
  'lecithines': 'Lecithin',
  'soja': 'Soy',
  'arachides': 'Peanuts',
  'noisettes': 'Hazelnuts',
  'amandes': 'Almonds',
  'sirop de glucose': 'Glucose Syrup',
  'poudre à lever': 'Baking Powder',
  'arômes': 'Flavorings',
  'amidon': 'Starch',
  'lactosérum': 'Whey',
  'conservateur': 'Preservative',
  'colorant': 'Colorant',
  'acidifiant': 'Acidifier',
  'correcteur d\'acidité': 'Acidity Regulator',
  'exhausteur de goût': 'Flavor Enhancer',
  'épaississant': 'Thickener',
  'gélifiant': 'Gelling Agent',
  'stabilisant': 'Stabilizer',
  'émulsifiant': 'Emulsifier',

  // Spanish
  'azúcar': 'Sugar',
  'agua': 'Water',
  'sal': 'Salt',
  'aceite de palma': 'Palm Oil',
  'harina de trigo': 'Wheat Flour',
  'leche': 'Milk',
  'huevos': 'Eggs',
  'mantequilla': 'Butter',
  'lecitinas': 'Lecithin',
  'cacahuetes': 'Peanuts',
  'avellanas': 'Hazelnuts',
  'almendras': 'Almonds',
  'jarabe de glucosa': 'Glucose Syrup',

  // German
  'zucker': 'Sugar',
  'wasser': 'Water',
  'salz': 'Salt',
  'palmöl': 'Palm Oil',
  'weizenmehl': 'Wheat Flour',
  'milch': 'Milk',
  'eier': 'Eggs',
  'butter': 'Butter',
  'lezithine': 'Lecithin',
  'erdnüsse': 'Peanuts',
  'haselnüsse': 'Hazelnuts',
  'mandeln': 'Almonds',
  'glukosesirup': 'Glucose Syrup',
};

const SIMPLIFICATIONS: Record<string, string> = {
  'e322': 'Soy Lecithin',
  'e621': 'MSG (Flavor Enhancer)',
  'e211': 'Sodium Benzoate (Preservative)',
  'e202': 'Potassium Sorbate (Preservative)',
  'e102': 'Tartrazine (Yellow Dye)',
  'e110': 'Sunset Yellow (Orange Dye)',
  'e129': 'Allura Red (Red Dye)',
  'e133': 'Brilliant Blue (Blue Dye)',
  'e150a': 'Caramel Color',
  'e150d': 'Sulfite Ammonia Caramel',
  'e330': 'Citric Acid',
  'e300': 'Vitamin C (Ascorbic Acid)',
  'e415': 'Xanthan Gum (Thickener)',
  'e412': 'Guar Gum (Thickener)',
  'e407': 'Carrageenan (Thickener)',
  'high fructose corn syrup': 'HFCS (High Sugar)',
  'maltodextrin': 'Processed Corn Starch',
  'modified starch': 'Modified Starch',
  'sodium nitrate': 'Curing Salt (Nitrate)',
  'sodium nitrite': 'Curing Salt (Nitrite)',
  'monosodium glutamate': 'MSG (Flavor Enhancer)',
  'aspartame': 'Artificial Sweetener',
  'acesulfame k': 'Artificial Sweetener',
  'sucralose': 'Artificial Sweetener',
  'hydrogenated': 'Hardened Fat',
  'partially hydrogenated': 'Trans Fat',
};

export function translateIngredient(name: string): string {
  const lower = name.toLowerCase().trim();

  // Try direct translation first
  if (TRANSLATIONS[lower]) return TRANSLATIONS[lower];

  // Try simplification
  if (SIMPLIFICATIONS[lower]) return SIMPLIFICATIONS[lower];

  // Try matching E-numbers pattern
  const eNumberMatch = lower.match(/e\s*\d{3}[a-z]?/);
  if (eNumberMatch && SIMPLIFICATIONS[eNumberMatch[0]]) {
    return SIMPLIFICATIONS[eNumberMatch[0]];
  }

  // Handle common prefixes/suffixes
  let simplified = name;

  // Remove technical chemical formatting like [30%] or (from soy)
  simplified = simplified.replace(/\[.*?\]/g, '').replace(/\(.*?\)/g, '').trim();

  return simplified;
}

export function getUserFriendlyExplanation(type: 'harmful' | 'moderate' | 'safe', name: string): string {
  const translated = translateIngredient(name);
  if (type === 'harmful') {
    return `${translated}: Highly processed or potentially harmful ingredient.`;
  }
  if (type === 'moderate') {
    return `${translated}: Limit consumption of this ingredient.`;
  }
  return `${translated}: Generally recognized as safe.`;
}
