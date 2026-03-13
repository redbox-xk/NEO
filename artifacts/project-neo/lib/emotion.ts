export type EmotionResult = {
  label: string;
  score: number;
  valence: "positive" | "negative" | "neutral";
  arousal: "high" | "medium" | "low";
};

const STRESS_WORDS = [
  "stressed", "overwhelmed", "tired", "exhausted", "anxious", "worried",
  "deadline", "urgent", "critical", "problem", "issue", "failing", "stuck",
  "hate", "can't", "impossible", "frustrated", "annoyed", "angry",
];

const POSITIVE_WORDS = [
  "great", "good", "excellent", "amazing", "happy", "excited", "love",
  "fantastic", "perfect", "awesome", "brilliant", "ready", "energized",
  "motivated", "focused", "clear", "confident", "yes", "sure", "absolutely",
];

const HIGH_AROUSAL_INDICATORS = [
  "!!!", "!!", "???", "NOW", "URGENT", "ASAP", "RIGHT NOW", "IMMEDIATELY",
];

function countExclamations(text: string): number {
  return (text.match(/!/g) || []).length;
}

function countQuestions(text: string): number {
  return (text.match(/\?/g) || []).length;
}

function avgWordLength(words: string[]): number {
  if (!words.length) return 0;
  return words.reduce((sum, w) => sum + w.length, 0) / words.length;
}

export function analyzeEmotion(text: string): EmotionResult {
  if (!text || text.trim().length < 2) {
    return { label: "neutral", score: 0.5, valence: "neutral", arousal: "low" };
  }

  const lower = text.toLowerCase();
  const words = lower.split(/\s+/).filter(Boolean);
  const upperRatio = (text.match(/[A-Z]/g) || []).length / Math.max(text.length, 1);

  let stressCount = 0;
  let positiveCount = 0;

  for (const word of words) {
    const clean = word.replace(/[^a-z]/g, "");
    if (STRESS_WORDS.includes(clean)) stressCount++;
    if (POSITIVE_WORDS.includes(clean)) positiveCount++;
  }

  const exclamations = countExclamations(text);
  const questions = countQuestions(text);
  const hasHighArousal = HIGH_AROUSAL_INDICATORS.some((ind) =>
    text.toUpperCase().includes(ind)
  );

  const sentenceCount = (text.match(/[.!?]+/g) || []).length || 1;
  const avgWordsPerSentence = words.length / sentenceCount;

  let arousal: "high" | "medium" | "low" = "low";
  if (hasHighArousal || exclamations > 2 || upperRatio > 0.3) {
    arousal = "high";
  } else if (exclamations > 0 || questions > 1 || avgWordsPerSentence > 20) {
    arousal = "medium";
  }

  let label = "neutral";
  let valence: "positive" | "negative" | "neutral" = "neutral";
  let score = 0.5;

  if (stressCount > positiveCount && stressCount > 0) {
    valence = "negative";
    score = Math.min(0.3 + stressCount * 0.08, 0.95);
    if (arousal === "high") {
      label = "stressed";
    } else if (stressCount > 2) {
      label = "anxious";
    } else {
      label = "concerned";
    }
  } else if (positiveCount > stressCount && positiveCount > 0) {
    valence = "positive";
    score = Math.min(0.6 + positiveCount * 0.07, 0.98);
    if (arousal === "high") {
      label = "excited";
    } else if (positiveCount > 2) {
      label = "energized";
    } else {
      label = "positive";
    }
  } else {
    if (questions > words.length * 0.15) {
      label = "curious";
      valence = "neutral";
      score = 0.55;
    } else if (avgWordsPerSentence < 5 && words.length < 10) {
      label = "terse";
      valence = "neutral";
      score = 0.45;
    } else {
      label = "neutral";
      valence = "neutral";
      score = 0.5;
    }
  }

  return { label, score, valence, arousal };
}

export function emotionToColor(emotion: EmotionResult): string {
  switch (emotion.label) {
    case "stressed":
    case "anxious": return "#FF4757";
    case "concerned": return "#FFA502";
    case "excited":
    case "energized": return "#2ED573";
    case "positive": return "#00E5FF";
    case "curious": return "#A29BFE";
    default: return "#8899AA";
  }
}
