export interface ProductData {
  code: string;
  name: string;
  brand: string;
  ingredients: string;
  nutritionGrade: string;
  category: string;
  imageUrl: string;
  nutriments: {
    energy: number;
    fat: number;
    sugars: number;
    salt: number;
    proteins: number;
    fiber: number;
    carbohydrates?: number;
    saturatedFat?: number;
  };
  source?: string;
  categoryType?: string;
  description?: string;
  insights?: string;
  safetyRating?: string;
}

export async function fetchProduct(barcode: string): Promise<ProductData | null> {
  try {
    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/get-product?barcode=${encodeURIComponent(barcode)}`;
    const res = await fetch(url, {
      headers: {
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      },
    });
    if (!res.ok) return null;
    const json = await res.json();
    const p = json.product;
    if (!p) return null;
    return {
      code: barcode,
      name: p.name || "Unknown Product",
      brand: p.brand || "Unknown Brand",
      ingredients: p.ingredients || "",
      nutritionGrade: (p.nutrition_grade || "E").toUpperCase(),
      category: p.category || "General",
      imageUrl: p.image_url || "",
      nutriments: {
        energy: p.nutriments?.energy || 0,
        fat: p.nutriments?.fat || 0,
        sugars: p.nutriments?.sugars || 0,
        salt: p.nutriments?.salt || 0,
        proteins: p.nutriments?.proteins || 0,
        fiber: p.nutriments?.fiber || 0,
        carbohydrates: p.nutriments?.carbohydrates || 0,
        saturatedFat: p.nutriments?.["saturated-fat"] || p.nutriments?.saturatedFat || 0,
      },
      source: json.source,
      categoryType: p.category_type || "other",
      description: p.description || "",
      insights: p.insights || "",
      safetyRating: p.safety_rating || "",
    };
  } catch {
    return null;
  }
}

export interface AlternativeProduct {
  name: string;
  brand: string;
  nutritionGrade: string;
  imageUrl: string;
  code: string;
  score: number;
  reasons: string[];
  aiSuggested?: boolean;
}

interface CurrentRef {
  nutritionGrade: string;
  nutriments?: ProductData["nutriments"];
  ingredients?: string;
  code?: string;
}

const HARMFUL_KEYWORDS = [
  "palm oil", "high fructose", "aspartame", "sodium nitrite",
  "sodium nitrate", "msg", "monosodium glutamate", "bha", "bht",
  "potassium bromate", "artificial color", "artificial flavor",
  "hydrogenated", "carrageenan",
];

function countHarmful(ingredients: string): number {
  if (!ingredients) return 0;
  const lower = ingredients.toLowerCase();
  return HARMFUL_KEYWORDS.reduce((acc, k) => (lower.includes(k) ? acc + 1 : acc), 0);
}

function scoreCandidate(p: any, current: CurrentRef): { score: number; reasons: string[] } {
  const gradeOrder = ["A", "B", "C", "D", "E"];
  const grade = (p.nutrition_grades || "").toUpperCase();
  const currentIdx = gradeOrder.indexOf(current.nutritionGrade.toUpperCase());
  const candIdx = gradeOrder.indexOf(grade);

  const reasons: string[] = [];
  let score = 0;

  if (candIdx >= 0 && currentIdx >= 0 && candIdx < currentIdx) {
    score += (currentIdx - candIdx) * 20;
    reasons.push(`Better grade (${grade})`);
  }

  const curSugar = current.nutriments?.sugars ?? 0;
  const candSugar = p.nutriments?.sugars_100g ?? 0;
  if (curSugar > 0 && candSugar < curSugar * 0.75) {
    score += 15;
    reasons.push("Lower sugar");
  }

  const curFat = current.nutriments?.fat ?? 0;
  const candFat = p.nutriments?.fat_100g ?? 0;
  if (curFat > 0 && candFat < curFat * 0.75) {
    score += 10;
    reasons.push("Lower fat");
  }

  const curSalt = current.nutriments?.salt ?? 0;
  const candSalt = p.nutriments?.salt_100g ?? 0;
  if (curSalt > 0 && candSalt < curSalt * 0.75) {
    score += 10;
    reasons.push("Lower salt");
  }

  const candFiber = p.nutriments?.fiber_100g ?? 0;
  const curFiber = current.nutriments?.fiber ?? 0;
  if (candFiber > curFiber + 1) {
    score += 8;
    reasons.push("More fiber");
  }

  const candProtein = p.nutriments?.proteins_100g ?? 0;
  const curProtein = current.nutriments?.proteins ?? 0;
  if (candProtein > curProtein + 2) {
    score += 6;
    reasons.push("More protein");
  }

  const candHarmful = countHarmful(p.ingredients_text || p.ingredients_text_en || "");
  const curHarmful = countHarmful(current.ingredients || "");
  if (candHarmful < curHarmful) {
    score += (curHarmful - candHarmful) * 5;
    reasons.push("Fewer additives");
  } else if (candHarmful === 0 && curHarmful === 0) {
    // neutral
  }

  return { score, reasons };
}

export async function fetchAlternatives(
  category: string,
  currentGrade: string,
  current?: Omit<CurrentRef, "nutritionGrade">
): Promise<AlternativeProduct[]> {
  try {
    if (!category) return [];
    const cat = encodeURIComponent(category);
    const res = await fetch(
      `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${cat}&search_simple=1&action=process&json=1&page_size=40&sort_by=nutrition_grade_fr`
    );
    const data = await res.json();
    const ref: CurrentRef = {
      nutritionGrade: currentGrade,
      nutriments: current?.nutriments,
      ingredients: current?.ingredients,
      code: current?.code,
    };

    const ranked = (data.products || [])
      .filter((p: any) => p.product_name && p.code !== ref.code)
      .map((p: any) => {
        const { score, reasons } = scoreCandidate(p, ref);
        return { p, score, reasons };
      })
      .filter((x) => x.score > 0 && x.reasons.length > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(({ p, score, reasons }): AlternativeProduct => ({
        name: p.product_name,
        brand: p.brands || "Unknown",
        nutritionGrade: (p.nutrition_grades || "").toUpperCase(),
        imageUrl: p.image_url || p.image_front_url || "",
        code: p.code || "",
        score,
        reasons,
      }));

    return ranked;
  } catch {
    return [];
  }
}

export async function fetchAISuggestedAlternatives(
  name: string,
  category: string,
  ingredients: string
): Promise<AlternativeProduct[]> {
  try {
    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/suggest-alternatives`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({ name, category, ingredients }),
    });
    if (!res.ok) return [];
    const json = await res.json();
    const items = (json.alternatives || []) as Array<{
      name: string;
      brand?: string;
      reasons: string[];
    }>;
    return items.map((a, i) => ({
      name: a.name,
      brand: a.brand || "Suggested",
      nutritionGrade: "",
      imageUrl: "",
      code: `ai-${i}`,
      score: 0,
      reasons: a.reasons || [],
      aiSuggested: true,
    }));
  } catch {
    return [];
  }
}
