import { createServer, type ServerResponse } from "node:http";
import type { RuntimeProviderConfig } from "./provider-binding.js";

export type Request = {
  model: string;
  messages: Array<{ role: string; content: unknown }>;
  tools?: Array<{ function: { name: string } }>;
  reasoning_effort?: string;
};

export function reply(res: ServerResponse, model: string, text: string, calls: Array<{ name: string; args: unknown }> = [], finish = "stop") {
  const base = { id: "fixture", object: "chat.completion.chunk", created: 1, model };
  const delta = calls.length ? {
    role: "assistant",
    tool_calls: calls.map(({ name, args }, index) => ({ index, id: `call-${model}-${index}`, type: "function", function: { name, arguments: JSON.stringify(args) } })),
  } : { role: "assistant", content: text };
  res.writeHead(200, { "content-type": "text/event-stream" });
  res.write(`data: ${JSON.stringify({ ...base, choices: [{ index: 0, delta, finish_reason: null }] })}\n\n`);
  res.write(`data: ${JSON.stringify({ ...base, choices: [{ index: 0, delta: {}, finish_reason: calls.length ? "tool_calls" : finish }] })}\n\n`);
  res.end("data: [DONE]\n\n");
}

export async function startModelServer(handle: (request: Request, response: ServerResponse) => void | Promise<void>) {
  const requests: Request[] = [];
  const server = createServer(async (req, res) => {
    try {
      let raw = "";
      for await (const part of req) raw += part;
      const request = JSON.parse(raw) as Request;
      requests.push(request);
      await handle(request, res);
    } catch {
      res.writeHead(400).end();
    }
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const close = () => new Promise<void>((resolve, reject) => {
    server.closeAllConnections();
    server.close((error) => error ? reject(error) : resolve());
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing fixture address");
  const provider = (modelId: string): RuntimeProviderConfig => ({
    id: "fixture", name: "Fixture", modelId,
    baseUrl: `http://127.0.0.1:${address.port}/v1`,
    apiKey: "fixture", authKind: "api_key_and_base_url", apiStyle: "openai-chat",
    supportsReasoning: false, supportedThinkingLevels: ["off"],
  });
  return { provider, requests, close };
}
