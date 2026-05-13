import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json();
    const barcode = String(body.barcode || "").trim();
    const name = String(body.name || "").trim();

    if (!/^[0-9]{6,14}$/.test(barcode)) {
      return new Response(JSON.stringify({ error: "Invalid barcode" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!name || name.length > 200) {
      return new Response(JSON.stringify({ error: "Name required (max 200 chars)" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Reject duplicate pending submissions for same barcode
    const { data: existing } = await supabase
      .from("product_contributions")
      .select("id")
      .eq("barcode", barcode)
      .eq("status", "pending")
      .maybeSingle();

    if (existing) {
      return new Response(
        JSON.stringify({ error: "A pending submission already exists for this barcode" }),
        { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data, error } = await supabase
      .from("product_contributions")
      .insert({
        barcode,
        name: name.slice(0, 200),
        brand: body.brand ? String(body.brand).slice(0, 100) : null,
        ingredients: body.ingredients ? String(body.ingredients).slice(0, 4000) : null,
        category: body.category ? String(body.category).slice(0, 100) : null,
        image_url: body.image_url ? String(body.image_url).slice(0, 500) : null,
      })
      .select()
      .single();

    if (error) {
      console.error(error);
      return new Response(JSON.stringify({ error: "Failed to save submission" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true, id: data.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: "Invalid request" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});