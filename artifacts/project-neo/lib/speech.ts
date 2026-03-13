import * as Speech from "expo-speech";

let isSpeaking = false;

export type SpeechOptions = {
  rate?: number;
  pitch?: number;
  voice?: string;
};

export async function neoSpeak(text: string, opts: SpeechOptions = {}): Promise<void> {
  if (isSpeaking) {
    await neoStop();
  }

  const clean = text
    .replace(/\*\*/g, "")
    .replace(/\*/g, "")
    .replace(/#{1,6}\s/g, "")
    .replace(/`[^`]+`/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .trim();

  if (!clean) return;

  isSpeaking = true;

  return new Promise((resolve) => {
    Speech.speak(clean, {
      rate: opts.rate ?? 0.92,
      pitch: opts.pitch ?? 0.88,
      onDone: () => {
        isSpeaking = false;
        resolve();
      },
      onError: () => {
        isSpeaking = false;
        resolve();
      },
      onStopped: () => {
        isSpeaking = false;
        resolve();
      },
    });
  });
}

export async function neoStop(): Promise<void> {
  if (isSpeaking) {
    await Speech.stop();
    isSpeaking = false;
  }
}

export function isNeoSpeaking(): boolean {
  return isSpeaking;
}
