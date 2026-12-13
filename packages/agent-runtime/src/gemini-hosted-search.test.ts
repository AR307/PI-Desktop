import { describe, expect, it } from "vitest";
import { normalizeContext, type Message, type Model } from "@earendil-works/pi-ai";
import { streamSimple } from "@earendil-works/pi-ai/api/google-generative-ai";
import { hostedSearchFromMessage } from "@pi-desktop/shared";

const model: Model<"google-generative-ai"> = {
  id: "gemini-4-hydrogen", name: "Gemini", provider: "mirrorcoding", api: "google-generative-ai",
  reasoning: false, input: ["text"], contextWindow: 128000, maxTokens: 8192,
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
  baseUrl: "http://127.0.0.1:1/v1beta",
};
const call = { toolCall: { id: "s1", toolType: "GOOGLE_SEARCH_WEB", args: { query: "today" } }, thoughtSignature: "YWJj" };
const result = { toolResponse: { id: "s1", toolType: "GOOGLE_SEARCH_WEB", response: { count: 1 } } };
const text = { content: { role: "model", parts: [{ text: "Answer" }] }, finishReason: "STOP" };
const groundingMetadata = {
  webSearchQueries: ["today"],
  groundingChunks: [{ web: { uri: "https://example.org/", title: "Example" } }],
};

async function turn(enabled: boolean, candidates: object[], history: Message[] = []) {
  const messages: Message[] = [
    { role: "system", content: "Test", timestamp: 0, toolsAdded: [
      { name: "Read", description: "Read", parameters: { type: "object", properties: {} } },
    ] },
    { role: "user", content: "Search for news", timestamp: 1 },
    ...history,
  ];
  let body: { tools?: object[]; toolConfig?: object; contents?: { role: string; parts: object[] }[] } = {};
  const stream = streamSimple({ ...model, webSearch: enabled }, normalizeContext({ messages }), {
    apiKey: "fixture",
    fetch: async (input, init) => {
      body = await new Request(input, init).json();
      const sse = candidates.map(candidate => "data: " + JSON.stringify({ candidates: [candidate] }) + "\n\n").join("");
      return new Response(sse, { headers: { "Content-Type": "text/event-stream" } });
    },
  });
  const events = [];
  for await (const event of stream) events.push(event.type);
  const message = await stream.result();
  expect(message.stopReason, message.errorMessage).toBe("stop");
  return { body, events, message, search: hostedSearchFromMessage(message) };
}

describe("Gemini native web search", () => {
  it("keeps local tools, renders grounded sources and replays signed server parts on a follow-up", async () => {
    const first = await turn(true, [
      { content: { role: "model", parts: [call] } },
      { content: { role: "model", parts: [result] } },
      { ...text, groundingMetadata },
    ]);
    expect(first.body.tools).toEqual([expect.objectContaining({ functionDeclarations: expect.any(Array) }), { googleSearch: {} }]);
    expect(first.body.toolConfig).toMatchObject({ includeServerSideToolInvocations: true });
    expect(first.events).toContain("hosted_search_update");
    expect(first.events).not.toContain("toolcall_start");
    expect(first.search?.rounds).toMatchObject([{
      query: "today", status: "completed", sources: [{ url: "https://example.org/", title: "Example" }],
    }]);
    const next = await turn(true, [text], [first.message, { role: "user", content: "More", timestamp: 2 }]);
    expect(next.body.contents?.find(item => item.role === "model")?.parts).toEqual([call, result, { text: "Answer" }]);
    expect(next.search).toBeUndefined();
  });

  it("accepts metadata-only grounding and omits search when switched off", async () => {
    const active = await turn(true, [{ ...text, groundingMetadata }]);
    expect(active.search?.rounds[0]?.sources[0]?.title).toBe("Example");
    const off = await turn(false, [text]);
    expect(off.body.tools).toEqual([expect.objectContaining({ functionDeclarations: expect.any(Array) })]);
    expect(off.body.toolConfig).toBeUndefined();
    expect(off.search).toBeUndefined();
  });
});
