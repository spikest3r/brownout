// Shared helpers for the local Gemini scripts (expand-answers, generate-questions).
// The API key is read from GEMINI_API_KEY if set, otherwise typed in hidden. It is never saved or logged.
export const BASE = "https://generativelanguage.googleapis.com/v1beta";
export const DEFAULT_MODEL = "gemini-2.5-flash";

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Reads a line without echoing it. Ctrl+C cancels.
function readHidden(prompt: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    let buf = "";
    process.stdout.write(prompt);
    const done = (fn: () => void) => {
      stdin.removeListener("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
      process.stdout.write("\n");
      fn();
    };
    const onData = (chunk: string) => {
      for (const ch of chunk) {
        if (ch === "\r" || ch === "\n") return done(() => resolve(buf.trim()));
        if (ch === "\u0003") return done(() => reject(Error("Cancelled.")));
        if (ch === "\u007f" || ch === "\b") buf = buf.slice(0, -1);
        else buf += ch;
      }
    };
    stdin.setRawMode(true);
    stdin.setEncoding("utf8");
    stdin.resume();
    stdin.on("data", onData);
  });
}

export async function getKey(): Promise<string> {
  const fromEnv = process.env.GEMINI_API_KEY?.trim();
  if (fromEnv) return fromEnv;
  if (!process.stdin.isTTY) throw Error("No terminal to type the key in. Set GEMINI_API_KEY and try again.");
  const key = await readHidden("Gemini API key (hidden): ");
  if (!key) throw Error("No key entered.");
  return key;
}

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Retries rate limits and server errors with backoff; other errors are thrown at once.
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- external JSON, read defensively by callers
export async function call(url: string, key: string, init?: { body: unknown }): Promise<any> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, {
      method: init ? "POST" : "GET",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: init ? JSON.stringify(init.body) : undefined,
    });
    if (res.ok) return res.json();
    const text = (await res.text()).slice(0, 300);
    if ((res.status === 429 || res.status >= 500) && attempt < 4) {
      await sleep(5000 * 2 ** attempt);
      continue;
    }
    throw new HttpError(res.status, `Gemini returned ${res.status}: ${text}`);
  }
}

// Sends one generateContent request and returns the model's text.
export async function generateText(model: string, key: string, prompt: string, schema: object, temperature = 0.7): Promise<string> {
  const data = await call(`${BASE}/models/${model}:generateContent`, key, {
    body: {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json", responseSchema: schema, temperature },
    },
  });
  return data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
}

// Checks the key and model with one cheap request. Throws a readable error if either is bad.
export async function preflight(key: string, model: string): Promise<void> {
  await call(`${BASE}/models/${model}`, key).catch((e) => {
    throw Error(`Key or model check failed (${model}). ${(e as Error).message}`);
  });
}

// Model output is sometimes wrapped in ```json fences. Strip them, then parse; invalid JSON gives null.
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- external JSON, read defensively by callers
export function parseJson(raw: string): any {
  try {
    return JSON.parse(raw.replace(/```json|```/g, "").trim());
  } catch {
    return null;
  }
}
