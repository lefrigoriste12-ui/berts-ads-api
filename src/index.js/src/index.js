
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function response(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    // Paj prensipal la rete disponib
    if (path === "/" && request.method === "GET") {
      return new Response(
        "Hello World! BERT'S ADS WORLDWIDE API is running.",
        { headers: corsHeaders }
      );
    }

    // Verifye si API a ap mache
    if (path === "/api/health" && request.method === "GET") {
      try {
        await env.DB.prepare("SELECT 1").first();

        return response({
          success: true,
          service: "BERT'S ADS WORLDWIDE",
          database: "connected",
          message: "API is working.",
        });
      } catch (error) {
        return response({
          success: false,
          database: "error",
          message: "Database connection failed.",
        }, 500);
      }
    }

    // Afiche pakè piblisite ki disponib
    if (path === "/api/ad-packages" && request.method === "GET") {
      try {
        const result = await env.DB.prepare(
          "SELECT id, name, duration_days, price_cents, currency FROM ad_packages WHERE active = 1 ORDER BY price_cents"
        ).all();

        return response({
          success: true,
          packages: result.results || [],
        });
      } catch (error) {
        return response({
          success: false,
          message: "Unable to load advertising packages.",
        }, 500);
      }
    }

    return response({
      success: false,
      message: "Route not found.",
    }, 404);
  },
};
