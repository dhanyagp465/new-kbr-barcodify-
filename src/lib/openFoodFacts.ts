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
  price?: number;
}

export async function fetchProduct(barcode: string): Promise<ProductData | null> {
  try {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

    // Try Supabase Function first if configured
    if (supabaseUrl && supabaseKey) {
      try {
        const url = `${supabaseUrl}/functions/v1/get-product?barcode=${encodeURIComponent(barcode)}`;
        const res = await fetch(url, {
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
          },
        });
        if (res.ok) {
          const json = await res.json();
          if (json.product) {
            return {
              code: barcode,
              name: (json.product.name || "Unknown Product").replace(/\[\d+\]/g, "").trim(),
              brand: (json.product.brand || "Unknown Brand").replace(/\[\d+\]/g, "").trim(),
              ingredients: json.product.ingredients || "",
              nutritionGrade: (json.product.nutrition_grade || "E").toUpperCase(),
              category: json.product.category || "General",
              imageUrl: json.product.image_url || "",
              nutriments: {
                energy: json.product.nutriments?.energy || 0,
                fat: json.product.nutriments?.fat || 0,
                sugars: json.product.nutriments?.sugars || 0,
                salt: json.product.nutriments?.salt || 0,
                proteins: json.product.nutriments?.proteins || 0,
                fiber: json.product.nutriments?.fiber || 0,
                carbohydrates: json.product.nutriments?.carbohydrates || 0,
                saturatedFat: json.product.nutriments?.["saturated-fat"] || json.product.nutriments?.saturatedFat || 0,
              },
              source: json.source || "Supabase",
              categoryType: json.product.category_type || "other",
              description: json.product.description || "",
              insights: json.product.insights || "",
              safetyRating: json.product.safety_rating || "",
              price: json.product.price || json.product.price_100g || undefined,
            };
          }
        }
      } catch (e) {
        console.warn("Supabase fetch failed, falling back to direct OFF API", e);
      }
    }

    // Fallback to direct Open Food Facts API
    const offUrl = `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`;
    const offRes = await fetch(offUrl);
    if (!offRes.ok) return null;
    
    const offJson = await offRes.json();
    if (!offJson.product) return null;
    
    const p = offJson.product;
    return {
      code: barcode,
      name: (p.product_name || p.name || "Unknown Product").replace(/\[\d+\]/g, "").trim(),
      brand: (p.brands || p.brand || "Unknown Brand").replace(/\[\d+\]/g, "").trim(),
      ingredients: p.ingredients_text || p.ingredients || "",
      nutritionGrade: (p.nutrition_grades || p.nutrition_grade || "E").toUpperCase(),
      category: p.categories?.split(',')[0] || "General",
      imageUrl: p.image_url || p.image_front_url || "",
      nutriments: {
        energy: p.nutriments?.energy_100g || p.nutriments?.energy || 0,
        fat: p.nutriments?.fat_100g || p.nutriments?.fat || 0,
        sugars: p.nutriments?.sugars_100g || p.nutriments?.sugars || 0,
        salt: p.nutriments?.salt_100g || p.nutriments?.salt || 0,
        proteins: p.nutriments?.proteins_100g || p.nutriments?.proteins || 0,
        fiber: p.nutriments?.fiber_100g || p.nutriments?.fiber || 0,
        carbohydrates: p.nutriments?.carbohydrates_100g || 0,
        saturatedFat: p.nutriments?.["saturated-fat_100g"] || 0,
      },
      source: "Open Food Facts",
      categoryType: p.category_type || "other",
      description: p.description || "",
      insights: "",
      safetyRating: "",
      price: p.price || p.price_100g || undefined,
    };
  } catch (err) {
    console.error("Fetch product error:", err);
    return null;
  }
}

export interface AlternativeProduct {
  name: string;
  brand: string;
  nutritionGrade: string;
  imageUrl: string;
  imageSmallUrl: string;
  code: string;
  score: number;
  reasons: string[];
  aiSuggested?: boolean;
  price?: number;
  nutriments?: {
    energy?: number;
    fat?: number;
    sugars?: number;
    proteins?: number;
    fiber?: number;
    salt?: number;
  };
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
  current?: Omit<CurrentRef, "nutritionGrade"> & { name?: string }
): Promise<AlternativeProduct[]> {
  try {
    if (!category && !current?.name) return [];
    
    // Primary search: By Category
    const cat = encodeURIComponent(category || "");
    const nameWords = current?.name?.split(' ').slice(0, 2).join(' ') || "";
    const nameSearch = encodeURIComponent(nameWords);
    
    // Try category search first with tag filtering
    let url = `https://world.openfoodfacts.org/cgi/search.pl?tagtype_0=categories&tag_contains_0=contains&tag_0=${cat}&action=process&json=1&page_size=50&sort_by=unique_scans_n`;
    
    // If no category, or if we want better relevance, we can mix in name search
    if (!category && nameSearch) {
      url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${nameSearch}&search_simple=1&action=process&json=1&page_size=50&sort_by=unique_scans_n`;
    }

    let res = await fetch(url);
    let data = await res.json();

    // If category search is empty or too few, fallback to keyword search using product name
    if ((!data.products || data.products.length < 5) && nameSearch) {
      const fallbackUrl = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${nameSearch}&search_simple=1&action=process&json=1&page_size=50&sort_by=unique_scans_n`;
      const fallbackRes = await fetch(fallbackUrl);
      const fallbackData = await fallbackRes.json();
      if (fallbackData.products && fallbackData.products.length > (data.products?.length || 0)) {
        data = fallbackData;
      }
    }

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
        imageUrl:
          p.image_front_url ||
          p.image_url ||
          (p.code
            ? `https://images.openfoodfacts.org/images/products/${p.code.slice(0, 3)}/${p.code.slice(3, 6)}/${p.code.slice(6, 9)}/${p.code.slice(9)}/front_en.400.jpg`
            : ""),
        imageSmallUrl:
          p.image_front_small_url ||
          p.image_small_url ||
          p.image_front_url ||
          "",
        code: p.code || "",
        score,
        reasons,
        nutriments: {
          energy: p.nutriments?.energy_100g ?? p.nutriments?.energy ?? undefined,
          fat: p.nutriments?.fat_100g ?? p.nutriments?.fat ?? undefined,
          sugars: p.nutriments?.sugars_100g ?? p.nutriments?.sugars ?? undefined,
          proteins: p.nutriments?.proteins_100g ?? p.nutriments?.proteins ?? undefined,
          fiber: p.nutriments?.fiber_100g ?? p.nutriments?.fiber ?? undefined,
          salt: p.nutriments?.salt_100g ?? p.nutriments?.salt ?? undefined,
        },
      }));

    return ranked;
  } catch {
    return [];
  }
}

export async function fetchAISuggestedAlternatives(
  productName: string,
  category: string,
  ingredients: string
): Promise<AlternativeProduct[]> {
  const HF_API_KEY = import.meta.env.VITE_HF_API_KEY;
  const FALLBACKS: AlternativeProduct[] = [
    {
      name: "Healthy Multi-Grain Crackers",
      brand: "Organic Choice",
      nutritionGrade: "A",
      imageUrl: "https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=200&h=200&fit=crop",
      imageSmallUrl: "https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=200&h=200&fit=crop",
      code: "fallback-1",
      score: 95,
      reasons: ["High in fiber", "Zero added sugar"],
      price: 149,
      aiSuggested: true
    },
    {
      name: "Low-Fat Natural Yogurt",
      brand: "FreshDairy",
      nutritionGrade: "A",
      imageUrl: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=200&h=200&fit=crop",
      imageSmallUrl: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=200&h=200&fit=crop",
      code: "fallback-2",
      score: 90,
      reasons: ["Rich in probiotics", "No artificial colors"],
      price: 85,
      aiSuggested: true
    }
  ];

  try {
    const prompt = `<|system|>
You are a grocery expert. Suggest 3 real, healthy alternative products available in India for the given item.
Return ONLY a JSON array. Each object MUST have: "name", "brand", "price" (Number INR), "nutritionGrade" (A/B), and "reasons" (Array of 2 benefits).
<|user|>
Product: ${productName}
Category: ${category}
Ingredients: ${ingredients}
<|assistant|>`;

    const response = await fetch(
      "https://api-inference.huggingface.co/models/HuggingFaceH4/zephyr-7b-beta",
      {
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({
          inputs: prompt,
          parameters: { max_new_tokens: 600, temperature: 0.7 },
        }),
      }
    );

    if (!response.ok) {
      console.warn("HF API error, using fallbacks");
      return FALLBACKS;
    }

    const result = await response.json();
    const text = Array.isArray(result) ? result[0]?.generated_text : result.generated_text;
    const jsonMatch = text?.match(/\[\s*\{[\s\S]*\}\s*\]/);
    
    if (jsonMatch) {
      try {
        const items = JSON.parse(jsonMatch[0]);
        return items.map((a: any, i: number) => ({
          name: a.name,
          brand: a.brand || "Recommended",
          nutritionGrade: a.nutritionGrade || "A",
          imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200&h=200",
          imageSmallUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200&h=200",
          code: `ai-${i}-${Date.now()}`,
          score: 100,
          reasons: Array.isArray(a.reasons) ? a.reasons : ["Healthier Alternative"],
          price: Number(a.price) || 199,
          nutriments: { sugars: 0, proteins: 0, energy: 0, fat: 0 },
          aiSuggested: true,
        }));
      } catch (e) {
        console.error("JSON parse failed", e);
      }
    }

    return FALLBACKS;
  } catch (error) {
    console.error("HF AI search failed:", error);
    return FALLBACKS;
  }
}
