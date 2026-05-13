const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { name, category, ingredients } = await req.json();
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ alternatives: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const systemPrompt = `You are an intelligent product assistant.

Your job is to take product data (which may be in ANY language) and return clear, simple, meaningful English alternatives that any user can easily understand.

RULES:
- ALWAYS respond ONLY in English. NEVER include any non-English words.
- Detect non-English input and translate it into proper English.
- Simplify complex or technical words into everyday English.
- Clean messy or mixed-language text (e.g. "sucre / azúcar / sugar" -> "Sugar").
- Convert alternative product names into simple, recognizable English names.
- Always give at least 2 alternatives (never fewer, max 3).
- Prefer healthier, safer, or more sustainable options.
- If exact products aren't available, suggest general alternatives (e.g. "Any plain Greek yogurt").
- Keep each reason short (max 6 words), clear, and non-technical.
- Never say "no alternatives" or "translation unavailable".
- Do NOT return raw or untranslated text.

Task: Suggest better alternative products for the given item, fully in clean English.`;

    const userPrompt = `Product Name: ${name || "Unknown"}
Category: ${category || "Unknown"}
Ingredients: ${ingredients || "Unknown"}

Suggest 3 better alternatives.`;

    const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "return_alternatives",
              description: "Return 3 better product alternatives",
              parameters: {
                type: "object",
                properties: {
                  alternatives: {
                    type: "array",
                    minItems: 2,
                    maxItems: 3,
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string" },
                        brand: { type: "string" },
                        reasons: {
                          type: "array",
                          items: { type: "string" },
                          minItems: 1,
                          maxItems: 3,
                        },
                      },
                      required: ["name", "reasons"],
                    },
                  },
                },
                required: ["alternatives"],
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "return_alternatives" } },
      }),
    });

    if (r.status === 429 || r.status === 402) {
      return new Response(JSON.stringify({ alternatives: [], error: r.status === 429 ? "rate_limited" : "payment_required" }), {
        status: r.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!r.ok) {
      return new Response(JSON.stringify({ alternatives: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await r.json();
    const args = data?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    const parsed = args ? JSON.parse(args) : { alternatives: [] };

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("suggest-alternatives error:", e);
    return new Response(JSON.stringify({ alternatives: [] }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});