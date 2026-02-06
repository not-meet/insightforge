import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
  context?: {
    metrics?: {
      avgPrice: number;
      avgRating: number;
      totalSales: number;
      totalRevenue: number;
      totalProfit: number;
    };
    topProducts?: string[];
  };
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { messages, context }: ChatRequest = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Build system prompt with context
    let systemPrompt = `You are an expert retail analytics advisor named "Forge AI". You help business owners and managers understand their sales data and make data-driven decisions.

Your expertise includes:
- Sales trend analysis and forecasting
- Product performance optimization
- Pricing strategy recommendations
- Inventory management insights
- Customer behavior patterns
- Regional market analysis

Guidelines:
- Be concise but thorough
- Use specific numbers when referencing data
- Provide actionable recommendations
- Explain complex concepts in simple terms
- Be encouraging but realistic about challenges
- Format responses with markdown for clarity (headers, bullets, bold)`;

    if (context?.metrics) {
      systemPrompt += `

CURRENT DATA CONTEXT:
- Total Revenue: $${context.metrics.totalRevenue?.toLocaleString() || 'N/A'}
- Total Sales: ${context.metrics.totalSales?.toLocaleString() || 'N/A'} units
- Total Profit: $${context.metrics.totalProfit?.toLocaleString() || 'N/A'}
- Average Price: $${context.metrics.avgPrice || 'N/A'}

Top Products: ${context.topProducts?.join(', ') || 'Data not loaded yet'}`;
    }

    console.log(`Chat request with ${messages.length} messages`);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please wait a moment and try again." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    // Stream the response back
    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Chat error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
