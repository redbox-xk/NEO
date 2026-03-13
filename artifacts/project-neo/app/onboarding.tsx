import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NEO } from "@/constants/colors";
import { streamNEOChat } from "@/lib/api";
import { analyzeEmotion } from "@/lib/emotion";
import { neoSpeak, neoStop } from "@/lib/speech";
import { saveUserProfile, type UserProfile } from "@/lib/storage";

type ChatMsg = {
  id: string;
  role: "neo" | "user";
  content: string;
  isStreaming?: boolean;
};

const ONBOARDING_SEQUENCE = [
  { field: "name", question: "I am NEO — Neural Executive Orchestrator. Before I can calibrate to you, I need to know who I'm working with. What's your name?" },
  { field: "role", question: "What's your role? Job title or how you'd describe what you do." },
  { field: "workDescription", question: "Tell me about your work. What does a productive day look like for you?" },
  { field: "dailyRoutine", question: "Walk me through your typical daily routine — morning to night." },
  { field: "currentGoal", question: "What's your primary goal right now? The one thing that matters most." },
  { field: "stressLevel", question: "On a scale of 1 to 10, how stressed have you been lately?" },
  { field: "communicationStyle", question: "Last one. How do you prefer I communicate? Direct and brief, or detailed and thorough?" },
];

let msgCounter = 0;
function uid(): string {
  msgCounter++;
  return `msg-${Date.now()}-${msgCounter}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [inputText, setInputText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [profile, setProfile] = useState<Partial<UserProfile>>({});
  const [complete, setComplete] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const flatListRef = useRef<FlatList>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const firstQ = ONBOARDING_SEQUENCE[0].question;
    const firstMsg: ChatMsg = { id: uid(), role: "neo", content: firstQ };
    setMessages([firstMsg]);
    setTimeout(() => neoSpeak(firstQ), 600);
  }, []);

  const appendNEOMessage = useCallback((content: string, id: string) => {
    setMessages((prev) => {
      const existing = prev.find((m) => m.id === id);
      if (existing) {
        return prev.map((m) =>
          m.id === id ? { ...m, content, isStreaming: false } : m
        );
      }
      return [...prev, { id, role: "neo", content, isStreaming: true }];
    });
  }, []);

  const streamNEOResponse = useCallback(
    async (userMessages: { role: "user" | "assistant"; content: string }[], profileSoFar: Partial<UserProfile>, stepIdx: number) => {
      setIsStreaming(true);
      const neoMsgId = uid();
      abortRef.current = new AbortController();

      let fullContent = "";
      let assistantAdded = false;

      try {
        const contextMessages = [
          ...userMessages,
          {
            role: "user" as const,
            content: `[ONBOARDING STEP ${stepIdx + 1}/${ONBOARDING_SEQUENCE.length}] The user just answered. Their answer was: "${userMessages[userMessages.length - 1]?.content}". Now ask the next question: "${ONBOARDING_SEQUENCE[stepIdx]?.question || "Thank you."}" Stay in character as NEO. Respond naturally but move to the next question. Keep it brief — 1-2 sentences max before the question.`,
          },
        ];

        await streamNEOChat(
          contextMessages,
          profileSoFar as Record<string, string>,
          "neutral",
          (chunk) => {
            fullContent += chunk;
            if (!assistantAdded) {
              setMessages((prev) => [
                ...prev,
                { id: neoMsgId, role: "neo", content: fullContent, isStreaming: true },
              ]);
              assistantAdded = true;
            } else {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === neoMsgId ? { ...m, content: fullContent } : m
                )
              );
            }
          },
          abortRef.current.signal
        );

        setMessages((prev) =>
          prev.map((m) =>
            m.id === neoMsgId ? { ...m, isStreaming: false } : m
          )
        );

        await neoStop();
        neoSpeak(fullContent);
      } catch {
        if (!assistantAdded) {
          const fallback = ONBOARDING_SEQUENCE[stepIdx]?.question || "Processing complete.";
          setMessages((prev) => [
            ...prev,
            { id: neoMsgId, role: "neo", content: fallback, isStreaming: false },
          ]);
          neoSpeak(fallback);
        }
      } finally {
        setIsStreaming(false);
      }
    },
    []
  );

  const completeOnboarding = useCallback(async (finalProfile: Partial<UserProfile>) => {
    const completedProfile: UserProfile = {
      name: finalProfile.name || "User",
      role: finalProfile.role || "",
      workDescription: finalProfile.workDescription || "",
      dailyRoutine: finalProfile.dailyRoutine || "",
      currentGoal: finalProfile.currentGoal || "",
      stressLevel: finalProfile.stressLevel || "5",
      communicationStyle: finalProfile.communicationStyle || "direct",
      onboardingComplete: true,
      createdAt: new Date().toISOString(),
    };

    await saveUserProfile(completedProfile);

    const closingNeoId = uid();
    const closing = `Calibration complete. I know you now, ${completedProfile.name}. I'll adapt to your patterns, anticipate your needs, and handle what I can before you have to ask. We begin.`;

    setMessages((prev) => [...prev, { id: closingNeoId, role: "neo", content: closing }]);
    setComplete(true);
    await neoStop();
    await neoSpeak(closing);

    setTimeout(() => {
      router.replace("/(tabs)");
    }, 2400);
  }, []);

  const handleSend = useCallback(async () => {
    const text = inputText.trim();
    if (!text || isStreaming || complete) return;

    setInputText("");
    inputRef.current?.focus();

    const userMsg: ChatMsg = { id: uid(), role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);

    const field = ONBOARDING_SEQUENCE[currentStep]?.field;
    const newProfile = { ...profile, [field]: text };
    setProfile(newProfile);

    const emotion = analyzeEmotion(text);
    const nextStep = currentStep + 1;

    if (nextStep >= ONBOARDING_SEQUENCE.length) {
      await completeOnboarding(newProfile);
      return;
    }

    setCurrentStep(nextStep);

    const conversationHistory = [
      ...messages.map((m) => ({
        role: m.role === "neo" ? ("assistant" as const) : ("user" as const),
        content: m.content,
      })),
      { role: "user" as const, content: text },
    ];

    await streamNEOResponse(conversationHistory, newProfile, nextStep);
  }, [inputText, isStreaming, complete, currentStep, profile, messages, streamNEOResponse, completeOnboarding]);

  const renderMsg = ({ item }: { item: ChatMsg }) => (
    <View style={[styles.bubble, item.role === "neo" ? styles.neoBubble : styles.userBubble]}>
      {item.role === "neo" && <Text style={styles.neoBubbleSender}>NEO</Text>}
      <Text style={[styles.bubbleText, item.role === "neo" && styles.neoBubbleText]}>
        {item.content}
        {item.isStreaming && <Text style={styles.cursor}>|</Text>}
      </Text>
    </View>
  );

  const topPad = Platform.OS === "web" ? 60 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const progress = Math.min((currentStep / ONBOARDING_SEQUENCE.length) * 100, 100);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>CALIBRATION</Text>
          <Text style={styles.headerStep}>
            {complete ? "COMPLETE" : `${Math.min(currentStep + 1, ONBOARDING_SEQUENCE.length)} / ${ONBOARDING_SEQUENCE.length}`}
          </Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMsg}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />

        {!complete && (
          <View style={[styles.inputArea, { paddingBottom: bottomPad + 12 }]}>
            <TextInput
              ref={inputRef}
              style={styles.input}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Respond to NEO..."
              placeholderTextColor={NEO.whiteTertiary}
              multiline
              onSubmitEditing={handleSend}
              blurOnSubmit={false}
              editable={!isStreaming && !complete}
              returnKeyType="send"
            />
            <Pressable
              style={[styles.sendBtn, (!inputText.trim() || isStreaming) && styles.sendBtnDisabled]}
              onPress={handleSend}
              disabled={!inputText.trim() || isStreaming}
            >
              <Feather name="arrow-up" size={18} color={inputText.trim() && !isStreaming ? "#000" : NEO.whiteDim} />
            </Pressable>
          </View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: NEO.black },
  flex: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: NEO.graphiteBorder,
    gap: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    color: NEO.cyan,
    letterSpacing: 3,
  },
  headerStep: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    color: NEO.whiteDim,
    letterSpacing: 1.5,
  },
  progressBar: {
    height: 1.5,
    backgroundColor: NEO.graphiteElevated,
    borderRadius: 1,
  },
  progressFill: {
    height: 1.5,
    backgroundColor: NEO.cyan,
    borderRadius: 1,
  },
  messagesList: {
    padding: 20,
    gap: 14,
    paddingBottom: 8,
  },
  bubble: {
    borderRadius: 12,
    padding: 14,
    gap: 4,
    maxWidth: "85%",
  },
  neoBubble: {
    backgroundColor: NEO.cyanGhost,
    borderWidth: 0.5,
    borderColor: NEO.cyanDim,
    alignSelf: "flex-start",
  },
  userBubble: {
    backgroundColor: NEO.graphiteElevated,
    alignSelf: "flex-end",
    borderWidth: 0.5,
    borderColor: NEO.graphiteBorder,
  },
  neoBubbleSender: {
    fontFamily: "Inter_700Bold",
    fontSize: 7,
    color: NEO.cyan,
    letterSpacing: 2.5,
    marginBottom: 2,
  },
  bubbleText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: NEO.whiteSecondary,
    lineHeight: 20,
  },
  neoBubbleText: {
    color: NEO.white,
  },
  cursor: {
    color: NEO.cyan,
  },
  inputArea: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 0.5,
    borderTopColor: NEO.graphiteBorder,
    backgroundColor: NEO.black,
  },
  input: {
    flex: 1,
    backgroundColor: NEO.graphiteSurface,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: NEO.graphiteBorder,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: NEO.white,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    maxHeight: 100,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: NEO.cyan,
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnDisabled: {
    backgroundColor: NEO.graphiteElevated,
  },
});
