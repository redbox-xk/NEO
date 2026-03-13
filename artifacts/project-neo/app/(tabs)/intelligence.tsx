import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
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
import { AlertItem } from "@/components/AlertItem";
import { NEO } from "@/constants/colors";
import { useNEO } from "@/context/NEOContext";

const VOICE_COMMANDS = [
  { q: "What's on my schedule today?", a: "You have 3 events. Board meeting at 10AM, lunch window at noon, and a client call at 3PM. I've pre-loaded Q3 data for the board meeting." },
  { q: "Triage my emails.", a: "Done. 42 emails processed. 39 archived as noise. 3 flagged: Marcus Webb (urgent), Q4 budget approval, and a vendor contract — I've drafted replies based on your Tuesday logic." },
  { q: "Activate stealth mode.", a: "Stealth Mode engaged. All non-emergency pings held until 16:30. Deep-work playlist is active. You're in the zone." },
  { q: "What's my focus score?", a: "HRV is 58 — optimal range. Focus score at 87%. Flow state detected. Recommend no context-switching for the next 90 minutes." },
  { q: "Who's trying to track me?", a: "NEO-SHIELD intercepted 3 location requests in the last hour. LinkedIn, HotelApp, and AdNetwork-7. All obfuscated to city-level. Real coordinates protected." },
];

type VoiceMsg = {
  id: string;
  isNeo: boolean;
  text: string;
};

export default function IntelligenceScreen() {
  const insets = useSafeAreaInsets();
  const { alerts, markAlertRead, clearAlert, neoState, setNeoState, setLastCommand } = useNEO();
  const [messages, setMessages] = useState<VoiceMsg[]>([
    { id: "0", isNeo: true, text: "Good morning. I've handled it. Speak freely." },
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const typingDot1 = useSharedValue(0.3);
  const typingDot2 = useSharedValue(0.3);
  const typingDot3 = useSharedValue(0.3);

  useEffect(() => {
    if (isProcessing) {
      typingDot1.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 400 }),
          withTiming(0.3, { duration: 400 })
        ), -1, false
      );
      typingDot2.value = withDelay(133, withRepeat(
        withSequence(
          withTiming(1, { duration: 400 }),
          withTiming(0.3, { duration: 400 })
        ), -1, false
      ));
      typingDot3.value = withDelay(266, withRepeat(
        withSequence(
          withTiming(1, { duration: 400 }),
          withTiming(0.3, { duration: 400 })
        ), -1, false
      ));
    }
  }, [isProcessing]);

  const dot1Style = useAnimatedStyle(() => ({ opacity: typingDot1.value }));
  const dot2Style = useAnimatedStyle(() => ({ opacity: typingDot2.value }));
  const dot3Style = useAnimatedStyle(() => ({ opacity: typingDot3.value }));

  const handleCommand = (cmd: typeof VOICE_COMMANDS[0]) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const userMsg: VoiceMsg = {
      id: Date.now().toString() + "u",
      isNeo: false,
      text: cmd.q,
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsProcessing(true);
    setNeoState("processing");

    setTimeout(() => {
      setIsProcessing(false);
      setNeoState("passive");
      const neoMsg: VoiceMsg = {
        id: Date.now().toString() + "n",
        isNeo: true,
        text: cmd.a,
      };
      setMessages((prev) => [...prev, neoMsg]);
      setLastCommand(cmd.a.split(".")[0] + ".");
    }, 1800);
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPad + 20, paddingBottom: bottomPad + 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>INTELLIGENCE</Text>
          <Text style={styles.pageSubtitle}>Voice Interface & Alerts</Text>
        </View>

        <View style={styles.chatSection}>
          <Text style={styles.sectionLabel}>VOICE COMMANDS</Text>
          <View style={styles.messages}>
            {messages.map((msg) => (
              <View
                key={msg.id}
                style={[
                  styles.bubble,
                  msg.isNeo ? styles.neoBubble : styles.userBubble,
                ]}
              >
                {msg.isNeo && (
                  <Text style={styles.bubbleSender}>NEO</Text>
                )}
                <Text style={[styles.bubbleText, msg.isNeo && styles.neoBubbleText]}>
                  {msg.text}
                </Text>
              </View>
            ))}

            {isProcessing && (
              <View style={[styles.bubble, styles.neoBubble]}>
                <Text style={styles.bubbleSender}>NEO</Text>
                <View style={styles.typingIndicator}>
                  <Animated.View style={[styles.typingDot, dot1Style]} />
                  <Animated.View style={[styles.typingDot, dot2Style]} />
                  <Animated.View style={[styles.typingDot, dot3Style]} />
                </View>
              </View>
            )}
          </View>

          <View style={styles.commandsList}>
            <Text style={styles.commandsLabel}>SUGGESTED COMMANDS</Text>
            {VOICE_COMMANDS.slice(0, 3).map((cmd) => (
              <Pressable
                key={cmd.q}
                style={({ pressed }) => [styles.commandChip, pressed && styles.pressed]}
                onPress={() => handleCommand(cmd)}
                disabled={isProcessing}
              >
                <Feather name="mic" size={11} color={NEO.cyan} />
                <Text style={styles.commandChipText}>{cmd.q}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.alertsSection}>
          <View style={styles.alertsHeader}>
            <Text style={styles.sectionLabel}>SYSTEM ALERTS</Text>
            {alerts.filter(a => !a.read).length > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadBadgeText}>{alerts.filter(a => !a.read).length}</Text>
              </View>
            )}
          </View>

          {alerts.length === 0 ? (
            <View style={styles.emptyState}>
              <Feather name="check-circle" size={28} color={NEO.whiteDim} />
              <Text style={styles.emptyText}>No alerts. All clear.</Text>
            </View>
          ) : (
            <View style={styles.alertsList}>
              {alerts.map((alert) => (
                <AlertItem
                  key={alert.id}
                  alert={alert}
                  onPress={() => markAlertRead(alert.id)}
                  onDismiss={() => clearAlert(alert.id)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: NEO.black },
  content: { paddingHorizontal: 20, gap: 24 },
  pageHeader: { gap: 4 },
  pageTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: NEO.white,
    letterSpacing: 4,
  },
  pageSubtitle: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    color: NEO.whiteTertiary,
    letterSpacing: 1.5,
  },
  chatSection: { gap: 12 },
  sectionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 8,
    color: NEO.whiteTertiary,
    letterSpacing: 2.5,
  },
  messages: {
    backgroundColor: NEO.graphiteSurface,
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: NEO.graphiteBorder,
    padding: 14,
    gap: 10,
  },
  bubble: {
    borderRadius: 10,
    padding: 12,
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
  },
  bubbleSender: {
    fontFamily: "Inter_700Bold",
    fontSize: 7,
    color: NEO.cyan,
    letterSpacing: 2,
  },
  bubbleText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12.5,
    color: NEO.whiteSecondary,
    lineHeight: 18,
  },
  neoBubbleText: {
    color: NEO.white,
  },
  typingIndicator: {
    flexDirection: "row",
    gap: 4,
    paddingVertical: 2,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: NEO.cyan,
  },
  commandsList: { gap: 8 },
  commandsLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 7.5,
    color: NEO.whiteDim,
    letterSpacing: 2,
  },
  commandChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: NEO.graphiteSurface,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 0.5,
    borderColor: NEO.graphiteBorder,
  },
  commandChipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: NEO.whiteSecondary,
    flex: 1,
  },
  pressed: { opacity: 0.75 },
  alertsSection: { gap: 12 },
  alertsHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  unreadBadge: {
    backgroundColor: NEO.amber,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 18,
    alignItems: "center",
  },
  unreadBadgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 8,
    color: "#000",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 32,
    backgroundColor: NEO.graphiteSurface,
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: NEO.graphiteBorder,
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: NEO.whiteTertiary,
  },
  alertsList: { gap: 8 },
});
