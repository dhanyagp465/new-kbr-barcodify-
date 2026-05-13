const HF_API_KEY = import.meta.env.VITE_HF_API_KEY;

export async function fetchAISuggestedAlternatives(
  productName: string,
  category: string,
  ingredients: string
): Promise<any[]> {
  try {
    const prompt = `
      As a health-conscious AI assistant, suggest 3 healthier alternative products for the following scanned item:
      Product: ${productName}
      Category: ${category}
      Ingredients: ${ingredients}

      For each suggestion, provide:
      1. Product Name
      2. Estimated Price in INR
      3. Nutrition Grade (A, B, C, D, E)
      4. Key Health Benefit (Short, simple English)
      
      Respond ONLY in the following JSON format:
      [
        {
          "name": "Alternative Name",
          "price": 249,
          "nutritionGrade": "A",
          "benefit": "Lower sugar and high fiber"
        }
      ]
    `;

    const response = await fetch(
      "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2",
      {
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            max_new_tokens: 500,
            return_full_text: false,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error("AI Service failed");
    }

    const result = await response.json();
    const text = result[0]?.generated_text || "";
    
    // Attempt to extract JSON from the response text
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return parsed.map((item: any) => ({
        ...item,
        brand: "Recommended Alternative",
        imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200&h=200", // Generic healthy food placeholder
        nutriments: {
          sugars: 5,
          proteins: 10,
          energy: 150,
          fat: 2
        },
        reasons: [item.benefit || "Healthy Swap"]
      }));
    }
    
    return [];
  } catch (error) {
    console.error("AI Alternative search failed:", error);
    return [];
  }
}
