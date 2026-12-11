import { afterEach, describe, expect, it, vi } from "vitest";
import { handleAssistant } from "./openai.mjs";

const originalKey = process.env.OPENAI_API_KEY;
const originalFetch = globalThis.fetch;

afterEach(() => {
  if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY = originalKey;
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

describe("OpenAI assistant connector", () => {
  it("reports that the server key is required", async () => {
    delete process.env.OPENAI_API_KEY;
    const result = await handleAssistant(
      { messages: [{ role: "user", content: "Hola" }] },
      "http://127.0.0.1:4174",
    );
    expect(result.status).toBe(503);
    expect(result.body.error).toContain("OPENAI_API_KEY");
  });

  it("rejects invalid history before making a provider request", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    globalThis.fetch = vi.fn();
    const result = await handleAssistant(
      { messages: [] },
      "http://127.0.0.1:4174",
    );
    expect(result.status).toBe(422);
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("executes only the validated availability tool and returns the model answer", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    const calls = [];
    globalThis.fetch = vi.fn(async (url, options) => {
      const address = String(url);
      if (address.includes("api.openai.com")) {
        const request = JSON.parse(options.body);
        calls.push(request);
        if (calls.length === 1) {
          return new Response(
            JSON.stringify({
              output: [
                {
                  type: "function_call",
                  name: "get_available_tables",
                  call_id: "call-1",
                  arguments: JSON.stringify({
                    date: "2026-12-20",
                    time: "19:00",
                    guests: 4,
                  }),
                },
              ],
            }),
            { status: 200 },
          );
        }
        return new Response(
          JSON.stringify({
            output: [],
            output_text: "Hay una mesa disponible.",
          }),
          { status: 200 },
        );
      }
      return new Response(
        JSON.stringify({
          source: "local-demo",
          illustrative: true,
          tables: [
            {
              code: "T-02",
              zone: "Central / Tarima",
              capacity: 4,
              features: [],
              availability: "available",
            },
          ],
        }),
        { status: 200 },
      );
    });

    const result = await handleAssistant(
      {
        messages: [
          {
            role: "user",
            content: "Mesa para cuatro el 20 de diciembre a las 7 pm",
          },
        ],
      },
      "http://127.0.0.1:4174",
    );
    expect(result.status).toBe(200);
    expect(result.body.reply).toBe("Hay una mesa disponible.");
    expect(calls[0].tools[0].strict).toBe(true);
    expect(
      calls[1].input.some(
        (item) =>
          item.type === "function_call_output" && item.output.includes("T-02"),
      ),
    ).toBe(true);
  });
});
