const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export async function callOpenRouterWithFallback({ profile, messages }) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey || apiKey === "cole_sua_chave_aqui") {
    const error = new Error("OPENROUTER_API_KEY não configurada no backend/.env");
    error.status = 500;
    throw error;
  }

  const attempts = [];
  const models = Array.isArray(profile.models) && profile.models.length
    ? profile.models
    : ["openrouter/free"];

  for (const model of models) {
    try {
      const response = await fetch(OPENROUTER_URL, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": process.env.OPENROUTER_SITE_URL || "http://localhost:5173",
          "X-Title": process.env.OPENROUTER_APP_NAME || "PromptForge Local"
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: profile.temperature ?? 0.2,
          max_tokens: profile.max_tokens ?? 4000
        })
      });

      const raw = await response.text();
      let data;

      try {
        data = JSON.parse(raw);
      } catch {
        data = { raw };
      }

      if (!response.ok) {
        attempts.push({
          model,
          status: response.status,
          error: data?.error?.message || data?.raw || "Erro desconhecido"
        });
        continue;
      }

      const content = data?.choices?.[0]?.message?.content;

      if (!content) {
        attempts.push({
          model,
          status: response.status,
          error: "Resposta sem content em choices[0].message.content"
        });
        continue;
      }

      return {
        model,
        content,
        usage: data.usage ?? null,
        attempts
      };
    } catch (err) {
      attempts.push({
        model,
        status: "network",
        error: err.message
      });
    }
  }

  const error = new Error("Todos os modelos falharam.");
  error.status = 502;
  error.details = attempts;
  throw error;
}
