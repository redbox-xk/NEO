import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NEO } from "@/constants/colors";
import { streamNEOChat } from "@/lib/api";
import { analyzeEmotion, emotionToColor, type EmotionResult } from "@/lib/emotion";
import { neoSpeak, neoStop } from "@/lib/speech";
import {
  appendEmotionEntry,
  loadChatHistory,
  saveChatHistory,
  type ChatMessage,
} from "@/lib/storage";
import { useNEO } from "@/context/NEOContext";

type DisplayMsg = {
  id: string;
  role: "neo" | "user";
  content: string;
  isStreaming?: boolean;
  emotion?: EmotionResult;
};

let msgCounter = 0;
function uid(): string {
  msgCounter++;
  return `chat-${Date.now()}-${msgCounter}`;
}

const QUICK_PROMPTS = [
  "What should I focus on right now?",
  "Analyze my current situation.",
  "What's the highest-leverage action I can take today?",
  "Give me a mental model for this challenge.",
];

function TypingIndicator() {
  const d1 = useSharedValue(0.3);
  const d2 = useSharedValue(0.3);
  const d3 = useSharedValue(0.3);

  useEffect(() => {
    const animate = (sv: typeof d1, delay: number) => {
      sv.value = withDelay(
        delay,
        withRepeat(
          withSequence(withTiming(1, { duration: 380 }), withTiming(0.3, { duration: 380 })),
          -1,
          false
        )
      );
    };
    animate(d1, 0);
    animate(d2, 126);
    animate(d3, 252);
  }, []);

  const s1 = useAnimatedStyle(() => ({ opacity: d1.value }));
  const s2 = useAnimatedStyle(() => ({ opacity: d2.value }));
  const s3 = useAnimatedStyle(() => ({ opacity: d3.value }));

  return (
    <View style={styles.typingRow}>
      <Animated.View style={[styles.typingDot, s1]} />
      <Animated.View style={[styles.typingDot, s2]} />
      <Animated.View style={[styles.typingDot, s3]} />
    </View>
  );
}

export default function IntelligenceScreen() {
  const insets = useSafeAreaInsets();
  const { neoState, setNeoState, setLastCommand, userProfile } = useNEO();
  const [messages, setMessages] = useState<DisplayMsg[]>([]);
  const [inputText, setInputText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [showTyping, setShowTyping] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState<EmotionResult>({ label: "neutral", score: 0.5, valence: "neutral", arousal: "low" });
  const [isSpeaking, setIsSpeaking] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const flatListRef = useRef<FlatList>(null);
  const abortRef = useRef<AbortController | null>(null);
  const initializedRef = useRef(false);

  const topPad = Platform.OS === "web" ? 60 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    loadChatHistory().then((saved) => {
      if (saved.length > 0) {
        setMessages(
          saved.map((m) => ({
            id: uid(),
            role: m.role === "assistant" ? "neo" : "user",
            content: m.content,
          }))
        );
      } else {
        const greeting = userProfile?.name
          ? `Ready, ${userProfile.name}. What needs to be handled?`
          : "Ready. What needs to be handled?";
        setMessages([{ id: uid(), role: "neo", content: greeting }]);
        setTimeout(() => neoSpeak(greeting), 400);
      }
    });
  }, [userProfile]);

  const handleSend = useCallback(
    async (text?: string) => {
      const msg = (text ?? inputText).trim();
      if (!msg || isStreaming) return;

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setInputText("");
      inputRef.current?.focus();

      const emotion = analyzeEmotion(msg);
      setCurrentEmotion(emotion);

      appendEmotionEntry({
        timestamp: new Date().toISOString(),
        emotion: emotion.label,
        score: emotion.score,
        text: msg,
      });

      const userMsgId = uid();
      setMessages((prev) => [
        ...prev,
        { id: userMsgId, role: "user", content: msg, emotion },
      ]);
      setShowTyping(true);
      setIsStreaming(true);
      setNeoState("processing");

      const neoMsgId = uid();
      let fullContent = "";
      let assistantAdded = false;

      abortRef.current = new AbortController();

      try {
        const apiMessages = messages
          .slice(-20)
          .map((m) => ({ role: m.role === "neo" ? ("assistant" as const) : ("user" as const), content: m.content }));
        apiMessages.push({ role: "user", content: msg });

        const profileMap: Record<string, string> = userProfile
          ? {
              name: userProfile.name,
              role: userProfile.role,
              work: userProfile.workDescription,
              routine: userProfile.dailyRoutine,
              goal: userProfile.currentGoal,
              stressLevel: userProfile.stressLevel,
              communicationStyle: userProfile.communicationStyle,
            }
          : {};

        await streamNEOChat(
          apiMessages,
          profileMap,
          emotion.label,
          (chunk) => {
            fullContent += chunk;
            setShowTyping(false);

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

        setLastCommand(fullContent.split(".")[0] + ".");
        setNeoState("passive");

        if (fullContent) {
          setIsSpeaking(true);
          await neoStop();
          await neoSpeak(fullContent);
          setIsSpeaking(false);
        }

        const allMsgs: ChatMessage[] = [
          ...messages.map((m) => ({
            id: m.id,
            role: m.role === "neo" ? ("assistant" as const) : ("user" as const),
            content: m.content,
            timestamp: new Date().toISOString(),
          })),
          { id: userMsgId, role: "user" as const, content: msg, timestamp: new Date().toISOString(), emotion: emotion.label },
          { id: neoMsgId, role: "assistant" as const, content: fullContent, timestamp: new Date().toISOString() },
        ];
        saveChatHistory(allMsgs);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        setShowTyping(false);
        if (!assistantAdded) {
          setMessages((prev) => [
            ...prev,
            { id: neoMsgId, role: "neo", content: "Signal lost. Try again.", isStreaming: false },
          ]);
        }
        setNeoState("alert");
        setTimeout(() => setNeoState("passive"), 2000);
      } finally {
        setIsStreaming(false);
        setShowTyping(false);
      }
    },
    [inputText, isStreaming, messages, userProfile, setNeoState, setLastCommand]
  );

  const handleStop = useCallback(async () => {
    abortRef.current?.abort();
    await neoStop();
    setIsSpeaking(false);
    setIsStreaming(false);
    setShowTyping(false);
    setNeoState("passive");
  }, [setNeoState]);

  const handleClearHistory = useCallback(async () => {
    await saveChatHistory([]);
    const greeting = userProfile?.name
      ? `Clean slate, ${userProfile.name}. Go.`
      : "Clean slate. Go.";
    setMessages([{ id: uid(), role: "neo", content: greeting }]);
    neoSpeak(greeting);
  }, [userProfile]);

  const renderMessage = useCallback(
    ({ item }: { item: DisplayMsg }) => {
      const isNeo = item.role === "neo";
      return (
        <View style={[styles.bubble, isNeo ? styles.neoBubble : styles.userBubble]}>
          {isNeo && <Text style={styles.neoBubbleSender}>NEO</Text>}
          {!isNeo && item.emotion && (
            <View style={styles.emotionTag}>
              <View style={[styles.emotionDot, { backgroundColor: emotionToColor(item.emotion) }]} />
              <Text style={[styles.emotionLabel, { color: emotionToColor(item.emotion) }]}>
                {item.emotion.label.toUpperCase()}
              </Text>
            </View>
          )}
          <Text style={[styles.bubbleText, isNeo && styles.neoBubbleText]}>
            {item.content}
            {item.isStreaming && <Text style={styles.cursor}>|</Text>}
          </Text>
        </View>
      );
    },
    []
  );

  const emotionColor = emotionToColor(currentEmotion);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>INTELLIGENCE</Text>
            <Text style={styles.headerSub}>Neural Interface</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={[styles.emotionPill, { borderColor: emotionColor }]}>
              <View style={[styles.emotionPillDot, { backgroundColor: emotionColor }]} />
              <Text style={[styles.emotionPillText, { color: emotionColor }]}>
                {currentEmotion.label.toUpperCase()}
              </Text>
            </View>
            {isSpeaking && (
              <View style={styles.speakingBadge}>
                <Feather name="volume-2" size={10} color={NEO.cyan} />
              </View>
            )}
            <Pressable onPress={handleClearHistory} style={styles.clearBtn}>
              <Feather name="trash-2" size={14} color={NEO.whiteDim} />
            </Pressable>
          </View>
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
          renderItem={renderMessage}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListFooterComponent={
            showTyping ? (
              <View style={[styles.bubble, styles.neoBubble]}>
                <Text style={styles.neoBubbleSender}>NEO</Text>
                <TypingIndicator />
              </View>
            ) : null
          }
        />

        <View style={[styles.inputContainer, { paddingBottom: bottomPad + 8 }]}>
          {!isStreaming && messages.length <= 2 && (
            <View style={styles.quickPrompts}>
              {QUICK_PROMPTS.slice(0, 2).map((p) => (
                <Pressable
                  key={p}
                  style={({ pressed }) => [styles.quickChip, pressed && styles.pressed]}
                  onPress={() => handleSend(p)}
                >
                  <Text style={styles.quickChipText}>{p}</Text>
                </Pressable>
              ))}
            </View>
          )}

          <View style={styles.inputRow}>
            <TextInput
              ref={inputRef}
              style={styles.input}
              value={inputText}
              onChangeText={setInputText}
              placeholder={isStreaming ? "NEO is processing..." : "Ask NEO anything..."}
              placeholderTextColor={NEO.whiteTertiary}
              multiline
              blurOnSubmit={false}
              editable={!isStreaming}
              returnKeyType="send"
              onSubmitEditing={() => handleSend()}
            />
            {isStreaming ? (
              <Pressable style={styles.stopBtn} onPress={handleStop}>
                <Feather name="square" size={16} color={NEO.white} />
              </Pressable>
            ) : (
              <Pressable
                style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
                onPress={() => handleSend()}
                disabled={!inputText.trim()}
              >
                <Feather name="arrow-up" size={18} color={inputText.trim() ? "#000" : NEO.whiteDim} />
              </Pressable>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: NEO.black },
  flex: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: NEO.graphiteBorder,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: NEO.white,
    letterSpacing: 3,
  },
  headerSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 9,
    color: NEO.whiteTertiary,
    letterSpacing: 2,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  emotionPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 0.5,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  emotionPillDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  emotionPillText: {
    fontFamily: "Inter_700Bold",
    fontSize: 7,
    letterSpacing: 1.5,
  },
  speakingBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: NEO.cyanGhost,
    alignItems: "center",
    justifyContent: "center",
  },
  clearBtn: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  messagesList: {
    padding: 16,
    gap: 12,
    paddingBottom: 8,
  },
  bubble: {
    borderRadius: 12,
    padding: 13,
    gap: 4,
    maxWidth: "88%",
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
  },
  emotionTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 2,
  },
  emotionDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  emotionLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 7,
    letterSpacing: 1.5,
  },
  bubbleText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13.5,
    color: NEO.whiteSecondary,
    lineHeight: 20,
  },
  neoBubbleText: {
    color: NEO.white,
  },
  cursor: {
    color: NEO.cyan,
  },
  typingRow: {
    flexDirection: "row",
    gap: 4,
    paddingVertical: 3,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: NEO.cyan,
  },
  inputContainer: {
    borderTopWidth: 0.5,
    borderTopColor: NEO.graphiteBorder,
    backgroundColor: NEO.black,
    gap: 8,
    paddingTop: 10,
    paddingHorizontal: 16,
  },
  quickPrompts: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  quickChip: {
    backgroundColor: NEO.graphiteSurface,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 0.5,
    borderColor: NEO.graphiteBorder,
  },
  quickChipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    color: NEO.whiteSecondary,
  },
  pressed: { opacity: 0.7 },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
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
    maxHeight: 120,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: NEO.cyan,
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnDisabled: {
    backgroundColor: NEO.graphiteElevated,
  },
  stopBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FF4757",
    alignItems: "center",
    justifyContent: "center",
  },
});
