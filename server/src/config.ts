export type CoworkerConfig = {
  port: number;
  /** When true, GET /ready returns 503 if no LLM API key. Default false (demo-friendly). */
  requireLlm: boolean;
  llmApiKey: string | undefined;
  llmBaseUrl: string;
  llmModel: string;
  enableA2a: boolean;
};

export function loadConfig(): CoworkerConfig {
  return {
    port: Number(process.env.COWORKER_PORT ?? "8080"),
    requireLlm: process.env.COWORKER_REQUIRE_LLM === "true",
    llmApiKey: process.env.COWORKER_LLM_API_KEY,
    llmBaseUrl: process.env.COWORKER_LLM_BASE_URL ?? "https://api.openai.com/v1",
    llmModel: process.env.COWORKER_LLM_MODEL ?? "gpt-4o-mini",
    enableA2a: process.env.COWORKER_ENABLE_A2A === "true",
  };
}

export function isLlmConfigured(config: CoworkerConfig): boolean {
  return Boolean(config.llmApiKey && config.llmApiKey.length > 0);
}
