export async function getAIRecommendation(req, res, userPrompt, filteredProducts) {
  const API_KEY = process.env.GEMINI_API_KEY;

  if (!API_KEY) {
    return {
      success: true,
      message: "Products matched your search successfully.",
      products: filteredProducts,
    };
  }

  const URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${API_KEY}`;

  try {
    const geminiPrompt = `
Here is a list of available products:
${JSON.stringify(filteredProducts, null, 2)}

Based on this user request, return only the best matching products from the list above.
User request: ${userPrompt}

If none of the available products match the request, return [].
Return only a valid JSON array of matching product IDs as strings.
Example: ["product-id-1", "product-id-2"]
Do not include markdown, explanation, or extra text.
`;

    const response = await fetch(URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: geminiPrompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 300,
        },
      }),
    });

    if (!response.ok) {
      return {
        success: true,
        message: "Products matched your search successfully.",
        products: filteredProducts,
      };
    }

    const data = await response.json();
    const aiResponsetext = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";

    if (!aiResponsetext) {
      return {
        success: true,
        message: "Products matched your search successfully.",
        products: filteredProducts,
      };
    }

    const cleanedText = aiResponsetext
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    if(!cleanedText){
      return {
        success: true,
        message:"Products matched your search successfully.",
        products: filteredProducts,
      };
    }

    const jsonStart = cleanedText.indexOf("[");
    const jsonEnd = cleanedText.lastIndexOf("]");

    if(jsonStart===-1 || jsonEnd===-1 || jsonEnd < jsonStart){
      return {
        success: true,
        message:"Products matched your search successfully.",
        products: filteredProducts,
      };
    }

    let aiProducts;
    try {
      aiProducts = JSON.parse(cleanedText.slice(jsonStart,jsonEnd + 1));
    } catch (error) {
      return {
        success: true,
        message:"Products matched your search successfully.",
        products: filteredProducts,
      };
    }

    if(!Array.isArray(aiProducts) || aiProducts.length===0){
      return {
        success: false,
        message:"No matching products found.",
        products: [],
      };
    }

    const matchedIds = aiProducts.map((product) =>
      typeof product==="string" ? product : product?.id
    );
    const products = filteredProducts.filter((product) => matchedIds.includes(product.id));

    if(products.length===0){
      return {
        success: false,
        message:"No matching products found.",
        products: [],
      };
    }

    return {
      success: true,
      message:"Products matched your search successfully.",
      products,
    };
  } catch (error) {
    return {
      success: true,
      message:"Products matched your search successfully.",
      products: filteredProducts,
    };
  }
}
