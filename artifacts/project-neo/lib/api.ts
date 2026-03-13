import { fetch } from "expo/fetch";

function getApiBase(): string {
  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  if (domain) {
    return `https://${domain}/api-server/api/`;
  }
  return "http://localhost:3001/api/";
}

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type UserProfile = Record<string, string>;

let streamCounter = 0;

export async function streamNEOChat(
  messages: ChatMessage[],
  userProfile: UserProfile,
  emotion: string,
  onChunk: (text: string) => void,
  signal?: AbortSignal
): Promise<string> {
  const base = getApiBase();
  streamCounter++;

  const response = await fetch(`${base}neo/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify({ messages, userProfile, emotion }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`NEO API error: ${response.status}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();
  let buffer = "";
  let fullContent = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const data = line.slice(6).trim();
      if (data === "[DONE]") continue;

      try {
        const parsed = JSON.parse(data);
        if (parsed.content) {
          fullContent += parsed.content;
          onChunk(parsed.content);
        }
      } catch {}
    }
  }

  return fullContent;
}
