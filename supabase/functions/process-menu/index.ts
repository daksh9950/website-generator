import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageUrl, vendorName, whatsappNumber, phoneNumber, slug } = await req.json();

    if (!imageUrl) {
      return new Response(JSON.stringify({ error: "imageUrl is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Step 1: Use AI with vision to extract & structure the menu from the image
    const extractionResponse = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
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
              content: `You are an expert OCR and menu extraction AI. Extract menu items from the image. Return ONLY valid JSON with this structure:
{
  "shopName": "detected or use provided name",
  "items": [
    { "name": "Item Name", "price": 10 }
  ]
}
If you can't read prices, estimate or use 0. Always return valid JSON only, no markdown.`,
            },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `Extract the menu from this image. Shop name: "${vendorName || "My Shop"}"`,
                },
                {
                  type: "image_url",
                  image_url: { url: imageUrl },
                },
              ],
            },
          ],
          tools: [
            {
              type: "function",
              function: {
                name: "extract_menu",
                description: "Extract structured menu data from image",
                parameters: {
                  type: "object",
                  properties: {
                    shopName: { type: "string" },
                    items: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          name: { type: "string" },
                          price: { type: "number" },
                        },
                        required: ["name", "price"],
                        additionalProperties: false,
                      },
                    },
                  },
                  required: ["shopName", "items"],
                  additionalProperties: false,
                },
              },
            },
          ],
          tool_choice: {
            type: "function",
            function: { name: "extract_menu" },
          },
        }),
      }
    );

    if (!extractionResponse.ok) {
      const errText = await extractionResponse.text();
      console.error("AI extraction error:", extractionResponse.status, errText);
      throw new Error(`AI extraction failed: ${extractionResponse.status}`);
    }

    const extractionData = await extractionResponse.json();
    const toolCall = extractionData.choices?.[0]?.message?.tool_calls?.[0];
    
    let structuredData;
    if (toolCall) {
      structuredData = JSON.parse(toolCall.function.arguments);
    } else {
      // Fallback: try parsing content directly
      const content = extractionData.choices?.[0]?.message?.content || "{}";
      structuredData = JSON.parse(content.replace(/```json?\n?/g, "").replace(/```/g, "").trim());
    }

    // Step 2: Generate HTML micro website
    const whatsappLink = whatsappNumber
      ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}`
      : null;
    const phoneLink = phoneNumber ? `tel:${phoneNumber}` : null;

    const menuItemsHTML = structuredData.items
      .map(
        (item: { name: string; price: number }) => `
        <div class="menu-item">
          <span class="item-name">${item.name}</span>
          <span class="item-dots"></span>
          <span class="item-price">₹${item.price}</span>
        </div>`
      )
      .join("\n");

    const generatedHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${structuredData.shopName} - Menu</title>
  <meta name="description" content="Digital menu for ${structuredData.shopName}">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', system-ui, sans-serif;
      background: linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%);
      min-height: 100vh;
      color: #1C1917;
    }
    .header {
      background: linear-gradient(135deg, #EA580C, #F97316);
      color: white;
      padding: 2rem 1.5rem;
      text-align: center;
      box-shadow: 0 4px 20px rgba(234, 88, 12, 0.3);
    }
    .header h1 {
      font-size: 1.8rem;
      font-weight: 800;
      letter-spacing: -0.02em;
    }
    .header p { opacity: 0.9; margin-top: 0.25rem; font-size: 0.9rem; }
    .menu-container {
      max-width: 480px;
      margin: 0 auto;
      padding: 1.5rem;
    }
    .menu-section {
      background: white;
      border-radius: 16px;
      padding: 1.5rem;
      box-shadow: 0 2px 12px rgba(0,0,0,0.08);
      margin-bottom: 1rem;
    }
    .menu-section h2 {
      font-size: 1.1rem;
      color: #EA580C;
      margin-bottom: 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 2px solid #FED7AA;
    }
    .menu-item {
      display: flex;
      align-items: baseline;
      padding: 0.75rem 0;
      border-bottom: 1px solid #FFF7ED;
    }
    .menu-item:last-child { border-bottom: none; }
    .item-name { font-weight: 600; font-size: 1rem; white-space: nowrap; }
    .item-dots { flex: 1; border-bottom: 2px dotted #D6D3D1; margin: 0 0.5rem; min-width: 20px; }
    .item-price { font-weight: 700; color: #EA580C; font-size: 1.05rem; white-space: nowrap; }
    .actions {
      display: flex;
      gap: 0.75rem;
      padding: 1rem 1.5rem;
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: white;
      box-shadow: 0 -4px 20px rgba(0,0,0,0.1);
      max-width: 480px;
      margin: 0 auto;
    }
    .btn {
      flex: 1;
      padding: 0.9rem;
      border: none;
      border-radius: 12px;
      font-size: 1rem;
      font-weight: 700;
      cursor: pointer;
      text-decoration: none;
      text-align: center;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }
    .btn-whatsapp { background: #25D366; color: white; }
    .btn-call { background: #EA580C; color: white; }
    .footer { text-align: center; padding: 2rem 1rem 6rem; color: #A8A29E; font-size: 0.75rem; }
  </style>
</head>
<body>
  <header class="header">
    <h1>${structuredData.shopName}</h1>
    <p>📋 Digital Menu</p>
  </header>
  <main class="menu-container">
    <section class="menu-section">
      <h2>🍽️ Our Menu</h2>
      ${menuItemsHTML}
    </section>
  </main>
  <div class="actions">
    ${whatsappLink ? `<a href="${whatsappLink}" class="btn btn-whatsapp" target="_blank">💬 WhatsApp</a>` : ""}
    ${phoneLink ? `<a href="${phoneLink}" class="btn btn-call">📞 Call</a>` : ""}
  </div>
  <div class="footer">
    <p>Powered by SMB Web Spinner</p>
  </div>
</body>
</html>`;

    // Step 3: Save to database
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: vendor, error: dbError } = await supabase
      .from("vendors")
      .upsert(
        {
          slug,
          vendor_name: structuredData.shopName,
          menu_image_url: imageUrl,
          structured_data: structuredData,
          generated_html: generatedHTML,
          whatsapp_number: whatsappNumber || null,
          phone_number: phoneNumber || null,
        },
        { onConflict: "slug" }
      )
      .select()
      .single();

    if (dbError) {
      console.error("DB error:", dbError);
      throw new Error(`Database error: ${dbError.message}`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        vendor,
        structuredData,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (e) {
    console.error("process-menu error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
