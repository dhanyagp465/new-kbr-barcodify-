import { translateIngredient } from './translator';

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

export function analyzeIngredients(ingredientsText: string, nutritionGrade: string): AnalysisResult {
  const raw = ingredientsText.toLowerCase();
  const parts = raw.split(/[,;()]/).map(s => s.trim()).filter(Boolean);

  const classified: IngredientClassification[] = parts.map(ing => {
    const norm = ing.replace(/[^a-z0-9 ]/g, '').trim();
    const translatedName = translateIngredient(ing);
    
    if ([...HARMFUL_INGREDIENTS].some(h => norm.includes(h))) return { name: translatedName, status: 'harmful' as const };
    if ([...MODERATE_INGREDIENTS].some(m => norm.includes(m))) return { name: translatedName, status: 'moderate' as const };
    return { name: translatedName, status: 'safe' as const };
  });

  const total = Math.max(classified.length, 1);
  const safeCount = classified.filter(i => i.status === 'safe').length;
  const warnings: string[] = [];
  
  if (['sugar', 'high fructose corn syrup', 'dextrose', 'maltodextrin', 'corn syrup', 'sucre', 'azúcar', 'zucker'].some(s => raw.includes(s))) {
    warnings.push('Contains High Sugar: Highly processed sweetener detected.');
  }
  if (PRESERVATIVES.some(p => raw.includes(p)) || raw.includes('conservateur') || raw.includes('conservante')) {
    warnings.push('Artificial Preservatives: Used to extend shelf life, may affect gut health.');
  }
  if (raw.includes('palm oil') || raw.includes('palm fat') || raw.includes('huile de palme') || raw.includes('aceite de palma')) {
    warnings.push('Contains Palm Oil: Saturated fat often linked to environmental concerns.');
  }
  if (ARTIFICIAL_COLORS.some(c => raw.includes(c))) {
    warnings.push('Artificial Colors: Chemical dyes detected.');
  }
  
  const foundAllergens = ALLERGENS.filter(a => raw.includes(a));
  if (foundAllergens.length) {
    foundAllergens.forEach(a => {
      warnings.push(`Allergy Alert: Contains ${a}.`);
    });
  }

  const isVegan = !NON_VEGAN.some(nv => raw.includes(nv));

  // 1. Grade Score Logic
  const gradeScores: Record<string, number> = {
    'A': 10, 'B': 8, 'C': 6, 'D': 4, 'E': 2, 'UNKNOWN': 5
  };
  const gradeScore = gradeScores[nutritionGrade.toUpperCase()] || gradeScores['UNKNOWN'];

  // 2. Ingredient Score Logic
  const ingredientScore = Math.floor((safeCount / total) * 10);

  // 3. Final Weighted Score Logic
  const finalScore = Math.floor((gradeScore * 0.6) + (ingredientScore * 0.4));

  // 4. Clamp & Final Score
  const score = Math.max(0, Math.min(10, finalScore));

  // 5. Status Thresholds
  const status = score >= 8 ? 'Healthy' : score >= 5 ? 'Moderate' : 'Avoid';
  
  let summary = 'Excellent choice! This product is made with clean ingredients.';
  if (status === 'Moderate') summary = 'This product is okay, but contains some processed additives or higher sugar levels.';
  if (status === 'Avoid') summary = 'We recommend avoiding this. It is highly processed and contains several concerning ingredients.';

  return {
    ingredients: classified,
    healthScore: score,
    status,
    warnings,
    isVegan,
    allergens: foundAllergens,
    summary,
  };
}
