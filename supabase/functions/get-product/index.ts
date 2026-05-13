import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

interface ProductPayload {
  barcode: string;
  name: string;
  brand: string | null;
  ingredients: string;
  nutrition_grade: string;
  category: string;
  image_url: string;
  nutriments: Record<string, number>;
  source: string;
  category_type?: string; // food | cosmetics | medicine | household | personal_care | other
  description?: string;
  insights?: string; // AI-generated user-friendly analysis
  safety_rating?: string; // Safe | Moderate | Caution
}

function isValidBarcode(b: string) {
  return /^[0-9]{6,14}$/.test(b);
}

async function fromOpenFoodFacts(barcode: string): Promise<ProductPayload | null> {
  try {
    const r = await fetch(
      `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`
    );
    const data = await r.json();
    if (data.status !== 1) return null;
    const p = data.product;
    return {
      barcode,
      name: p.product_name || "Unknown Product",
      brand: p.brands || null,
      ingredients: p.ingredients_text || p.ingredients_text_en || "",
      nutrition_grade: (p.nutrition_grades || "e").toUpperCase(),
      category: p.categories?.split(",")[0]?.trim() || "General",
      image_url: p.image_url || p.image_front_url || "",
      nutriments: {
        energy: p.nutriments?.["energy-kcal_100g"] || 0,
        fat: p.nutriments?.fat_100g || 0,
        sugars: p.nutriments?.sugars_100g || 0,
        salt: p.nutriments?.salt_100g || 0,
        proteins: p.nutriments?.proteins_100g || 0,
        fiber: p.nutriments?.fiber_100g || 0,
      },
      source: "openfoodfacts",
      category_type: "food",
    };
  } catch {
    return null;
  }
}

async function fromOpenBeautyFacts(barcode: string): Promise<ProductPayload | null> {
  try {
    const r = await fetch(`https://world.openbeautyfacts.org/api/v0/product/${barcode}.json`);
    const data = await r.json();
    if (data.status !== 1) return null;
    const p = data.product;
    return {
      barcode,
      name: p.product_name || "Unknown Product",
      brand: p.brands || null,
      ingredients: p.ingredients_text || p.ingredients_text_en || "",
      nutrition_grade: "",
      category: p.categories?.split(",")[0]?.trim() || "Cosmetics",
      image_url: p.image_url || p.image_front_url || "",
      nutriments: {},
      source: "openbeautyfacts",
      category_type: "cosmetics",
    };
  } catch {
    return null;
  }
}

async function fromOpenProductsFacts(barcode: string): Promise<ProductPayload | null> {
  try {
    const r = await fetch(`https://world.openproductsfacts.org/api/v0/product/${barcode}.json`);
    const data = await r.json();
    if (data.status !== 1) return null;
    const p = data.product;
    return {
      barcode,
      name: p.product_name || "Unknown Product",
      brand: p.brands || null,
      ingredients: p.ingredients_text || "",
      nutrition_grade: "",
      category: p.categories?.split(",")[0]?.trim() || "General",
      image_url: p.image_url || p.image_front_url || "",
      nutriments: {},
      source: "openproductsfacts",
      category_type: "household",
    };
  } catch {
    return null;
  }
}

async function fromAI(barcode: string): Promise<ProductPayload | null> {
  if (!LOVABLE_API_KEY) return null;
  try {
    const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content:
              "You identify consumer products of ANY category (food, cosmetics, OTC medicine, household, personal care, electronics, etc.) from their barcode (EAN/UPC) by searching the web (Google, OpenFoodFacts, OpenBeautyFacts, manufacturer/retailer sites). Only return data verifiable online — do NOT guess. All output MUST be in English (translate if needed). If the barcode cannot be confidently matched, return an empty string for name. Always call the return_product function.",
          },
          {
            role: "user",
            content: `Search the web for barcode ${barcode}. Find: real product name, brand, category, category_type (food|cosmetics|medicine|household|personal_care|other), ingredients, short description, and (if food) nutrition grade A–E. All in English.`,
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "return_product",
              description: "Return product info found from the web in English, or empty name if unknown",
              parameters: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  brand: { type: "string" },
                  ingredients: { type: "string" },
                  nutrition_grade: {
                    type: "string",
                    enum: ["A", "B", "C", "D", "E"],
                  },
                  category: { type: "string" },
                  category_type: {
                    type: "string",
                    enum: ["food", "cosmetics", "medicine", "household", "personal_care", "other"],
                  },
                  description: { type: "string" },
                  image_url: { type: "string" },
                },
                required: ["name", "category", "category_type"],
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "return_product" } },
      }),
    });
    if (!r.ok) return null;
    const data = await r.json();
    const args =
      data?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    if (!args) return null;
    const parsed = JSON.parse(args);
    if (!parsed.name || !parsed.name.trim()) return null;
    return {
      barcode,
      name: parsed.name,
      brand: parsed.brand || null,
      ingredients: parsed.ingredients || "",
      nutrition_grade: (parsed.nutrition_grade || "C").toUpperCase(),
      category: parsed.category || "General",
      image_url: parsed.image_url || "",
      nutriments: {},
      source: "ai",
      category_type: parsed.category_type || "other",
      description: parsed.description || "",
    };
  } catch {
    return null;
  }
}

async function enrichWithAI(p: ProductPayload): Promise<ProductPayload> {
  if (!LOVABLE_API_KEY) return p;
  try {
    const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content:
              "You translate product data to ENGLISH and write a short, friendly safety/usage analysis. Always call return_analysis. Keep insights to 2–3 short sentences. For medicine, give general non-prescription info only (never dosage advice). Detect category_type if missing.",
          },
          {
            role: "user",
            content: `Product: ${p.name}\nBrand: ${p.brand || "N/A"}\nCategory: ${p.category}\nCategory type: ${p.category_type || "unknown"}\nIngredients: ${p.ingredients || "N/A"}\nDescription: ${p.description || "N/A"}\n\nTranslate name/brand/category/ingredients/description to English (if not already). Provide insights and safety_rating.`,
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "return_analysis",
              description: "Translated fields + analysis",
              parameters: {
                type: "object",
                properties: {
                  name_en: { type: "string" },
                  brand_en: { type: "string" },
                  category_en: { type: "string" },
                  ingredients_en: { type: "string" },
                  description_en: { type: "string" },
                  category_type: {
                    type: "string",
                    enum: ["food", "cosmetics", "medicine", "household", "personal_care", "other"],
                  },
                  insights: { type: "string" },
                  safety_rating: { type: "string", enum: ["Safe", "Moderate", "Caution"] },
                },
                required: ["insights", "safety_rating", "category_type"],
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "return_analysis" } },
      }),
    });
    if (!r.ok) return p;
    const data = await r.json();
    const args = data?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    if (!args) return p;
    const a = JSON.parse(args);
    return {
      ...p,
      name: a.name_en || p.name,
      brand: a.brand_en || p.brand,
      category: a.category_en || p.category,
      ingredients: a.ingredients_en || p.ingredients,
      description: a.description_en || p.description || "",
      category_type: a.category_type || p.category_type || "other",
      insights: a.insights || "",
      safety_rating: a.safety_rating || "",
    };
  } catch {
    return p;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const barcode = url.searchParams.get("barcode")?.trim() || "";

    if (!isValidBarcode(barcode)) {
      return new Response(
        JSON.stringify({ error: "Invalid barcode format (6–14 digits required)" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 1. Local cache
    const { data: cached } = await supabase
      .from("products")
      .select("*")
      .eq("barcode", barcode)
      .maybeSingle();

    if (cached) {
      return new Response(
        JSON.stringify({ product: cached, source: cached.source, cached: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 2. OpenFoodFacts → 3. AI fallback
    // 2. Try OpenFoodFacts → OpenBeautyFacts → OpenProductsFacts → AI web fallback
    let payload = await fromOpenFoodFacts(barcode);
    if (!payload) payload = await fromOpenBeautyFacts(barcode);
    if (!payload) payload = await fromOpenProductsFacts(barcode);
    if (!payload) payload = await fromAI(barcode);

    if (!payload) {
      return new Response(
        JSON.stringify({ product: null, source: null, cached: false }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Enrich with English translation + AI insights
    payload = await enrichWithAI(payload);

    // Persist to cache (best-effort)
    await supabase.from("products").upsert(payload, { onConflict: "barcode" });

    return new Response(
      JSON.stringify({ product: payload, source: payload.source, cached: false }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("get-product error:", e);
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});