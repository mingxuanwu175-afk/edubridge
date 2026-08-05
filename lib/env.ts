/**
 * Env values arrive from dashboards, CLIs and pipes that love to smuggle in a
 * BOM or stray whitespace (production ANALYSIS_MODEL shipped as
 * "\uFEFFclaude-sonnet-5" and 404'd the model). Read every env through this
 * so the judgment layer can never be knocked over by a paste artifact.
 */
export function cleanEnv(name: string): string {
  return (process.env[name] ?? "").replace(/\uFEFF/g, "").trim();
}

export function analysisModel(): string {
  return cleanEnv("ANALYSIS_MODEL") || "claude-sonnet-5";
}

/** Only the exact value "1" forces mock mode (★1 ruling: prod "0" must never). */
export function isMockForced(): boolean {
  return cleanEnv("MOCK_MODE") === "1";
}
