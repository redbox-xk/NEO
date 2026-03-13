import AsyncStorage from "@react-native-async-storage/async-storage";

const PROFILE_KEY = "neo_user_profile";
const EMOTION_LOG_KEY = "neo_emotion_log";
const CHAT_HISTORY_KEY = "neo_chat_history";

export type UserProfile = {
  name: string;
  role: string;
  workDescription: string;
  dailyRoutine: string;
  currentGoal: string;
  stressLevel: string;
  communicationStyle: string;
  onboardingComplete: boolean;
  createdAt: string;
};

export type EmotionEntry = {
  timestamp: string;
  emotion: string;
  score: number;
  text: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  emotion?: string;
};

export async function loadUserProfile(): Promise<UserProfile | null> {
  try {
    const raw = await AsyncStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export async function clearUserProfile(): Promise<void> {
  await AsyncStorage.removeItem(PROFILE_KEY);
}

export async function loadEmotionLog(): Promise<EmotionEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(EMOTION_LOG_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as EmotionEntry[];
  } catch {
    return [];
  }
}

export async function appendEmotionEntry(entry: EmotionEntry): Promise<void> {
  const log = await loadEmotionLog();
  const updated = [...log, entry].slice(-100);
  await AsyncStorage.setItem(EMOTION_LOG_KEY, JSON.stringify(updated));
}

export async function loadChatHistory(): Promise<ChatMessage[]> {
  try {
    const raw = await AsyncStorage.getItem(CHAT_HISTORY_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as ChatMessage[];
  } catch {
    return [];
  }
}

export async function saveChatHistory(messages: ChatMessage[]): Promise<void> {
  const trimmed = messages.slice(-200);
  await AsyncStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(trimmed));
}
