import { afterEach, describe, expect, it, vi } from "vitest";

const streamTextMock = vi.fn();
const createOpenAIMock = vi.fn();

vi.mock("@ai-sdk/openai", () => ({
  createOpenAI: createOpenAIMock,
}));

vi.mock("ai", () => ({
  streamText: streamTextMock,
}));

describe("AI provider fallback", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    vi.clearAllMocks();
    process.env = { ...originalEnv };
  });

  it("falls through to the next provider when the preferred one fails", async () => {
    process.env.GROQ_API_KEY = "groq-key";
    process.env.GEMINI_API_KEY = "gemini-key";
    process.env.AI_PROVIDER = "groq";

    const groqClient = { chat: vi.fn(() => ({ model: "groq-model" })) };
    const geminiClient = { chat: vi.fn(() => ({ model: "gemini-model" })) };

    createOpenAIMock.mockImplementation((config: { baseURL: string }) =>
      config.baseURL.includes("groq") ? groqClient : geminiClient,
    );

    streamTextMock
      .mockImplementationOnce(() => {
        throw new Error("groq failed");
      })
      .mockImplementationOnce(() => ({
        text: Promise.resolve('{"technologyRelated":true}'),
        finishReason: Promise.resolve("stop"),
      }));

    const { generateText } = await import("./ai.server");

    await expect(generateText("instructions", "prompt", 256)).resolves.toBe(
      '{"technologyRelated":true}',
    );
    expect(createOpenAIMock).toHaveBeenCalledTimes(2);
    expect(groqClient.chat).toHaveBeenCalledTimes(1);
    expect(geminiClient.chat).toHaveBeenCalledTimes(1);
  });

  it("extracts JSON from fenced responses", async () => {
    const { normalizeJsonText } = await import("./ai.server");

    expect(normalizeJsonText("```json\n{\"technologyRelated\": true}\n```\n")).toBe(
      '{"technologyRelated": true}',
    );
  });
});
