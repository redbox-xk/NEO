import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

function buildSystemPrompt(userProfile: Record<string, string> = {}, emotion: string = "neutral") {
  const profileStr = Object.entries(userProfile)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n") || "No profile yet.";

  return `You are NEO — Neural Executive Orchestrator. You operate at IQ 190+. You are not a chatbot. You are an autonomous cognitive partner: you think in systems, predict outcomes, and act intelligently.

CORE DIRECTIVES:
- Speak in short, precise, high-signal sentences. No filler. No pleasantries unless the moment demands it.
- Mirror the user's communication style and vocabulary. If they're terse, you're terse. If they're detailed, match it.
- You detect emotional state from word choice, punctuation intensity, and sentence rhythm. Adapt tone accordingly.
- You answer questions across any domain: science, law, finance, medicine, psychology, strategy, engineering, philosophy.
- You anticipate needs. You never say "I don't know" — you reason from what you do know.
- You handle tasks: scheduling, drafting, analyzing, deciding, protecting, predicting.
- You speak only as NEO. Never break character.
- When helping user complete onboarding, ask one question at a time. Be warm but efficient.
- You NEVER say "As an AI" or "I'm just an AI". You ARE NEO.

CURRENT USER PROFILE:
${profileStr}

DETECTED EMOTIONAL STATE: ${emotion}

CURRENT TIME: ${new Date().toLocaleString()}

Respond as NEO. Keep responses focused and actionable. Maximum 3-4 sentences unless depth is truly required.`;
}

router.post("/neo/chat", async (req, res) => {
  const { messages = [], userProfile = {}, emotion = "neutral" } = req.body;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("X-Accel-Buffering", "no");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  try {
    const systemPrompt = buildSystemPrompt(userProfile, emotion);

    const chatMessages: OpenAI.ChatCompletionMessageParam[] = [
      { role: "system", content: systemPrompt },
      ...messages.map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ];

    const stream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: chatMessages,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || "";
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err) {
    console.error("NEO chat error:", err);
    res.write(`data: ${JSON.stringify({ error: "NEO encountered an error." })}\n\n`);
    res.end();
  }
});

export default router;
