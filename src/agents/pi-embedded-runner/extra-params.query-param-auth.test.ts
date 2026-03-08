import type { StreamFn } from "@mariozechner/pi-agent-core";
import type { Context, Model, SimpleStreamOptions } from "@mariozechner/pi-ai";
import { describe, expect, it, vi, afterEach } from "vitest";
import { applyExtraParamsToAgent } from "../pi-embedded-runner.js";

describe("applyExtraParamsToAgent > query param auth", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("does not apply query param wrapper when provider has no apiKeyQueryParam", () => {
    const calls: Array<SimpleStreamOptions | undefined> = [];
    const baseStreamFn: StreamFn = (_model, _context, options) => {
      calls.push(options as SimpleStreamOptions);
      return {} as ReturnType<StreamFn>;
    };
    const agent = { streamFn: baseStreamFn };

    applyExtraParamsToAgent(agent, undefined, "someProvider", "some-model");

    const model = { api: "openai-completions" } as Model<"openai-completions">;
    const context: Context = { messages: [] };
    void agent.streamFn?.(model, context, { apiKey: "real-key" } as SimpleStreamOptions);

    expect(calls).toHaveLength(1);
    // No query param wrapper: the original apiKey is preserved
    expect(calls[0]?.apiKey).toBe("real-key");
  });

  it("applies query param wrapper when cfg has apiKeyQueryParam for provider", () => {
    const calls: Array<SimpleStreamOptions | undefined> = [];
    const baseStreamFn: StreamFn = (_model, _context, options) => {
      calls.push(options as SimpleStreamOptions);
      return {} as ReturnType<StreamFn>;
    };
    const agent = { streamFn: baseStreamFn };

    const cfg = {
      models: {
        providers: {
          "bytedance-search": {
            baseUrl: "https://search.bytedance.net/gpt/openapi/online/v2",
            apiKeyQueryParam: "ak",
            chatCompletionsPath: "crawl",
            models: [],
          },
        },
      },
    };

    applyExtraParamsToAgent(
      agent,
      cfg as Parameters<typeof applyExtraParamsToAgent>[1],
      "bytedance-search",
      "gpt-5.4-2026-03-05",
    );

    const model = {
      api: "openai-completions",
      baseUrl: "https://search.bytedance.net/gpt/openapi/online/v2",
    } as Model<"openai-completions">;
    const context: Context = { messages: [] };
    void agent.streamFn?.(model, context, { apiKey: "real-api-key" } as SimpleStreamOptions);

    expect(calls).toHaveLength(1);
    // The wrapper should replace apiKey with the dummy value so pi-ai doesn't send Bearer
    expect(calls[0]?.apiKey).toBe("query-param-auth");
  });

  it("passes through unchanged when apiKey is missing", () => {
    const calls: Array<SimpleStreamOptions | undefined> = [];
    const baseStreamFn: StreamFn = (_model, _context, options) => {
      calls.push(options as SimpleStreamOptions);
      return {} as ReturnType<StreamFn>;
    };
    const agent = { streamFn: baseStreamFn };

    const cfg = {
      models: {
        providers: {
          "bytedance-search": {
            baseUrl: "https://search.bytedance.net/gpt/openapi/online/v2",
            apiKeyQueryParam: "ak",
            models: [],
          },
        },
      },
    };

    applyExtraParamsToAgent(
      agent,
      cfg as Parameters<typeof applyExtraParamsToAgent>[1],
      "bytedance-search",
      "gpt-5.4-2026-03-05",
    );

    const model = {
      api: "openai-completions",
      baseUrl: "https://search.bytedance.net/gpt/openapi/online/v2",
    } as Model<"openai-completions">;
    const context: Context = { messages: [] };
    // Call without apiKey
    void agent.streamFn?.(model, context, {} as SimpleStreamOptions);

    expect(calls).toHaveLength(1);
    // No apiKey provided, no transformation
    expect(calls[0]?.apiKey).toBeUndefined();
  });
});
