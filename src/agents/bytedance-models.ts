import type { ModelDefinitionConfig } from "../config/types.js";

/**
 * ByteDance Search API (search.bytedance.net) provider configuration.
 *
 * The ByteDance Search API is an OpenAI-compatible chat completions API that
 * uses query parameter authentication (`?ak=<key>`) and a custom endpoint path
 * (`/crawl` instead of the standard `/chat/completions`).
 *
 * Configuration:
 *   - Set `BYTEDANCE_API_KEY` to your ByteDance Search API key.
 *
 * For custom configuration, add to your openclaw.yaml:
 * ```yaml
 * models:
 *   providers:
 *     bytedance-search:
 *       baseUrl: "https://search.bytedance.net/gpt/openapi/online/v2"
 *       apiKey: "${BYTEDANCE_API_KEY}"
 *       apiKeyQueryParam: "ak"
 *       chatCompletionsPath: "crawl"
 *       headers:
 *         X-TT-LOGID: "YOUR_LOG_ID"
 *       models:
 *         - id: "gpt-5.4-2026-03-05"
 *           name: "ByteDance GPT 5.4"
 *           reasoning: false
 *           input: ["text"]
 *           contextWindow: 128000
 *           maxTokens: 8192
 * ```
 */

export const BYTEDANCE_BASE_URL = "https://search.bytedance.net/gpt/openapi/online/v2";
export const BYTEDANCE_API_KEY_QUERY_PARAM = "ak";
export const BYTEDANCE_CHAT_COMPLETIONS_PATH = "crawl";

export const BYTEDANCE_DEFAULT_MODEL_ID = "gpt-5.4-2026-03-05";
export const BYTEDANCE_DEFAULT_MODEL_REF = `bytedance-search/${BYTEDANCE_DEFAULT_MODEL_ID}`;

export const BYTEDANCE_DEFAULT_COST = {
  input: 0,
  output: 0,
  cacheRead: 0,
  cacheWrite: 0,
};

/**
 * Known ByteDance Search API model catalog.
 *
 * ByteDance may provide additional models; users can extend the list via
 * the `models.providers.bytedance.models` config key.
 */
export const BYTEDANCE_MODEL_CATALOG = [
  {
    id: "gpt-5.4-2026-03-05",
    name: "ByteDance GPT 5.4",
    reasoning: false,
    input: ["text"] as const,
    contextWindow: 128000,
    maxTokens: 8192,
  },
] as const;

export type ByteDanceCatalogEntry = (typeof BYTEDANCE_MODEL_CATALOG)[number];

export function buildByteDanceModelDefinition(entry: ByteDanceCatalogEntry): ModelDefinitionConfig {
  return {
    id: entry.id,
    name: entry.name,
    reasoning: entry.reasoning,
    input: [...entry.input],
    cost: BYTEDANCE_DEFAULT_COST,
    contextWindow: entry.contextWindow,
    maxTokens: entry.maxTokens,
  };
}
