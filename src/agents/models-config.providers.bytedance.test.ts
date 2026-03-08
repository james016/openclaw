import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { captureEnv } from "../test-utils/env.js";
import { resolveImplicitProviders } from "./models-config.providers.js";

describe("ByteDance Search provider", () => {
  it("includes bytedance-search when BYTEDANCE_API_KEY is configured", async () => {
    const agentDir = mkdtempSync(join(tmpdir(), "openclaw-test-"));
    const envSnapshot = captureEnv(["BYTEDANCE_API_KEY"]);
    process.env.BYTEDANCE_API_KEY = "test-ak-key"; // pragma: allowlist secret

    try {
      const providers = await resolveImplicitProviders({ agentDir });
      expect(providers?.["bytedance-search"]).toBeDefined();
      expect(providers?.["bytedance-search"]?.apiKey).toBe("BYTEDANCE_API_KEY");
      expect(providers?.["bytedance-search"]?.apiKeyQueryParam).toBe("ak");
      expect(providers?.["bytedance-search"]?.chatCompletionsPath).toBe("crawl");
    } finally {
      envSnapshot.restore();
    }
  });

  it("does not include bytedance-search when BYTEDANCE_API_KEY is not set", async () => {
    const agentDir = mkdtempSync(join(tmpdir(), "openclaw-test-"));
    const envSnapshot = captureEnv(["BYTEDANCE_API_KEY"]);
    delete process.env.BYTEDANCE_API_KEY;

    try {
      const providers = await resolveImplicitProviders({ agentDir });
      expect(providers?.["bytedance-search"]).toBeUndefined();
    } finally {
      envSnapshot.restore();
    }
  });
});
