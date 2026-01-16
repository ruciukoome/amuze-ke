// Create program registration via server-side function to avoid client-side RLS insert failures
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type RegistrationType =
  | "kenyan-experiences"
  | "homeschooling"
  | "school-experience"
  | "team-building"
  | "parties";

interface CreateRegistrationRequest {
  type: RegistrationType;
  row: Record<string, unknown>;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function assertAllowedType(type: string): asserts type is RegistrationType {
  const allowed: RegistrationType[] = [
    "kenyan-experiences",
    "homeschooling",
    "school-experience",
    "team-building",
    "parties",
  ];
  if (!allowed.includes(type as RegistrationType)) {
    throw new Error(`Unsupported registration type: ${type}`);
  }
}

function tableForType(type: RegistrationType): string {
  switch (type) {
    case "kenyan-experiences":
      return "kenyan_experiences_registrations";
    case "homeschooling":
      return "homeschooling_registrations";
    case "school-experience":
      return "school_experience_registrations";
    case "team-building":
      return "team_building_registrations";
    case "parties":
      return "parties_registrations";
  }
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
      return new Response(JSON.stringify({ error: "Server configuration error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify token (accept anon or authenticated tokens)
    const authSupabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await authSupabase.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const bodyText = await req.text();
    const parsed = JSON.parse(bodyText) as CreateRegistrationRequest;

    if (!parsed || typeof parsed !== "object") {
      return new Response(JSON.stringify({ error: "Invalid request body" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const type = (parsed as any).type;
    const row = (parsed as any).row;

    if (typeof type !== "string" || !isRecord(row)) {
      return new Response(JSON.stringify({ error: "Invalid payload" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    assertAllowedType(type);
    const table = tableForType(type);

    // Basic sanity checks for common required fields (keeps function generic)
    if (typeof row.email !== "string" || !row.email) {
      return new Response(JSON.stringify({ error: "Email is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (typeof row.phone !== "string" || !row.phone) {
      return new Response(JSON.stringify({ error: "Phone is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    const { data, error } = await supabaseAdmin
      .from(table)
      .insert([row])
      .select("*")
      .single();

    if (error) {
      console.error("create-program-registration insert error", {
        table,
        code: (error as any).code,
        message: error.message,
        details: (error as any).details,
      });
      return new Response(JSON.stringify({ error: error.message, code: (error as any).code }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ data }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("create-program-registration error", e);
    return new Response(JSON.stringify({ error: e?.message || "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
