import type { CoworkerConfig } from "./config.js";

export type LlmResult =
  | { ok: true; text: string }
  | { ok: false; code: "LLM_UNAVAILABLE"; message: string };

export async function invokeLlm(
  config: CoworkerConfig,
  prompt: string,
  signal?: AbortSignal,
): Promise<LlmResult> {
  if (!config.llmApiKey) {
    return {
      ok: false,
      code: "LLM_UNAVAILABLE",
      message: "No COWORKER_LLM_API_KEY configured; set it or rely on MCP mock only.",
    };
  }

  const url = `${config.llmBaseUrl.replace(/\/$/, "")}/chat/completions`;
  const body = {
    model: config.llmModel,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.2,
  };

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.llmApiKey}`,
      },
      body: JSON.stringify(body),
      signal,
    });

    if (!res.ok) {
      const t = await res.text();
      return {
        ok: false,
        code: "LLM_UNAVAILABLE",
        message: `LLM HTTP ${res.status}: ${t.slice(0, 500)}`,
      };
    }

    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = json.choices?.[0]?.message?.content ?? "";
    return { ok: true, text };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, code: "LLM_UNAVAILABLE", message: msg };
  }
}
