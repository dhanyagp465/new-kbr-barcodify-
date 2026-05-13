// Harmful ingredients database
const HARMFUL_INGREDIENTS = new Set([
  'aspartame', 'acesulfame', 'saccharin', 'sucralose',
  'sodium nitrite', 'sodium nitrate', 'potassium nitrate',
  'monosodium glutamate', 'msg', 'e621',
  'bha', 'bht', 'tbhq',
  'red 40', 'red 3', 'yellow 5', 'yellow 6', 'blue 1', 'blue 2',
  'e102', 'e110', 'e122', 'e124', 'e129', 'e133', 'e151',
  'e211', 'sodium benzoate', 'potassium sorbate',
  'partially hydrogenated', 'trans fat',
  'high fructose corn syrup', 'hfcs',
  'carrageenan', 'polysorbate 80',
]);

const MODERATE_INGREDIENTS = new Set([
  'palm oil', 'palm fat', 'vegetable oil',
  'sugar', 'dextrose', 'maltodextrin', 'corn syrup',
  'modified starch', 'e300', 'e330', 'citric acid',
  'soy lecithin', 'e322', 'mono and diglycerides',
  'natural flavors', 'natural flavours', 'artificial flavors',
  'caramel color', 'e150a', 'e150d',
  'xanthan gum', 'guar gum', 'cellulose',
]);

const ALLERGENS = ['milk', 'gluten', 'wheat', 'peanut', 'soy', 'egg', 'fish', 'shellfish', 'tree nut', 'sesame'];
const NON_VEGAN = ['milk', 'whey', 'casein', 'lactose', 'gelatin', 'honey', 'egg', 'carmine', 'shellac', 'lanolin', 'beeswax'];
const PRESERVATIVES = ['sodium benzoate', 'potassium sorbate', 'sodium nitrite', 'sodium nitrate', 'bha', 'bht', 'tbhq', 'e211', 'e200', 'e202'];
const ARTIFICIAL_COLORS = ['red 40', 'red 3', 'yellow 5', 'yellow 6', 'blue 1', 'blue 2', 'e102', 'e110', 'e122', 'e124', 'e129', 'e133'];

export interface IngredientClassification {
  name: string;
  status: 'safe' | 'moderate' | 'harmful';
}

export interface AnalysisResult {
  ingredients: IngredientClassification[];
  healthScore: number;
  status: 'Healthy' | 'Moderate' | 'Avoid';
  warnings: string[];
  isVegan: boolean;
  allergens: string[];
  summary: string;
}

export function analyzeIngredients(ingredientsText: string): AnalysisResult {
  const raw = ingredientsText.toLowerCase();
  const parts = raw.split(/[,;()]/).map(s => s.trim()).filter(Boolean);

  const classified: IngredientClassification[] = parts.map(ing => {
    const norm = ing.replace(/[^a-z0-9 ]/g, '').trim();
    if ([...HARMFUL_INGREDIENTS].some(h => norm.includes(h))) return { name: ing, status: 'harmful' as const };
    if ([...MODERATE_INGREDIENTS].some(m => norm.includes(m))) return { name: ing, status: 'moderate' as const };
    return { name: ing, status: 'safe' as const };
  });

  const harmfulCount = classified.filter(i => i.status === 'harmful').length;
  const moderateCount = classified.filter(i => i.status === 'moderate').length;
  const total = Math.max(classified.length, 1);

  let score = 10 - (harmfulCount * 3) - (moderateCount * 1);
  score = Math.max(1, Math.min(10, Math.round(score)));

  const warnings: string[] = [];
  if (['sugar', 'high fructose corn syrup', 'dextrose', 'maltodextrin', 'corn syrup'].some(s => raw.includes(s))) warnings.push('Excess Sugar');
  if (PRESERVATIVES.some(p => raw.includes(p))) warnings.push('Preservatives');
  if (raw.includes('palm oil') || raw.includes('palm fat')) warnings.push('Palm Oil');
  if (ARTIFICIAL_COLORS.some(c => raw.includes(c))) warnings.push('Artificial Colors');
  const foundAllergens = ALLERGENS.filter(a => raw.includes(a));
  if (foundAllergens.length) warnings.push(`Allergens: ${foundAllergens.join(', ')}`);

  const isVegan = !NON_VEGAN.some(nv => raw.includes(nv));

  const status = score >= 7 ? 'Healthy' : score >= 4 ? 'Moderate' : 'Avoid';
  const summaryMap = { Healthy: 'Safe', Moderate: 'Consume in moderation', Avoid: 'Avoid frequently' };

  return {
    ingredients: classified,
    healthScore: score,
    status,
    warnings,
    isVegan,
    allergens: foundAllergens,
    summary: summaryMap[status],
  };
}
