import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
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
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionNodeCard } from "@/components/ActionNodeCard";
import { HUDHeader } from "@/components/HUDHeader";
import { IntentRing } from "@/components/IntentRing";
import { ParticleField } from "@/components/ParticleField";
import { SemanticSidebar } from "@/components/SemanticSidebar";
import { NEO } from "@/constants/colors";
import { ActionNode, CONTACTS_DATA, useNEO } from "@/context/NEOContext";

const { width: W, height: H } = Dimensions.get("window");

const COMMANDS = [
  "I've handled it.",
  "Your calendar is optimized for tomorrow.",
  "Shields at 100%. No threats detected.",
  "Flow state locked in. 90-min block secured.",
  "39 emails triaged. 3 flagged for your review.",
  "Meeting conflict resolved. Coffee ordered.",
];

const PENDING_ACTIONS: ActionNode[] = [
  {
    id: "a1",
    title: "Approve flight upgrade?",
    description: "Business class to SFO. Saves 4hrs on return leg. Departs Thursday 08:45.",
    cost: "$120 upgrade",
    type: "approve",
  },
  {
    id: "a2",
    title: "Block Friday deep-work?",
    description: "You have 3 uninterrupted hours available. Recommend locking for Q4 planning.",
    type: "schedule",
  },
  {
    id: "a3",
    title: "Enable tracker obfuscation?",
    description: "LinkedIn is requesting precise location. Obfuscate to city-level?",
    type: "approve",
  },
];

export default function NEOHome() {
  const insets = useSafeAreaInsets();
  const {
    neoState,
    setNeoState,
    biometric,
    activeContact,
    setActiveContact,
    pendingAction,
    setPendingAction,
    stealthMode,
    toggleStealth,
    lastCommand,
    setLastCommand,
    dailyBriefs,
    userProfile,
  } = useNEO();

  useEffect(() => {
    if (Platform.OS === "web") return;
    (async () => {
      try {
        await Location.requestForegroundPermissionsAsync();
      } catch {}
      try {
        await Notifications.requestPermissionsAsync();
      } catch {}
    })();
  }, []);

  const commandOpacity = useSharedValue(1);
  const glowOpacity = useSharedValue(0.4);

  useEffect(() => {
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.8, { duration: 2500 }),
        withTiming(0.3, { duration: 2500 })
      ),
      -1,
      false
    );

    const interval = setInterval(() => {
      commandOpacity.value = withTiming(0, { duration: 400 }, () => {
        commandOpacity.value = withTiming(1, { duration: 400 });
      });
      setLastCommand(COMMANDS[Math.floor(Math.random() * COMMANDS.length)]);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!pendingAction) {
      const nextIdx = Math.floor(Math.random() * PENDING_ACTIONS.length);
      const timeout = setTimeout(() => {
        setPendingAction(PENDING_ACTIONS[nextIdx]);
        setNeoState("action");
      }, 6000);
      return () => clearTimeout(timeout);
    }
  }, [pendingAction]);

  const commandStyle = useAnimatedStyle(() => ({ opacity: commandOpacity.value }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const topPad = Platform.OS === "web" ? 67 + 50 : insets.top + 50;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleApprove = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setNeoState("processing");
    setLastCommand("Confirmed. Executing now.");
    setPendingAction(null);
    setTimeout(() => setNeoState("passive"), 3000);
  };

  const handleDismiss = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setNeoState("passive");
    setLastCommand("Dismissed. Monitoring.");
    setPendingAction(null);
  };

  const handleContactPress = (id: string) => {
    const c = CONTACTS_DATA.find((x) => x.id === id);
    if (activeContact?.id === id) {
      setActiveContact(null);
    } else {
      setActiveContact(c ?? null);
    }
  };

  const nowHour = new Date().getHours();
  const currentBriefIdx = dailyBriefs.findIndex((b) => {
    const h = parseInt(b.hour.split(":")[0]);
    return h <= nowHour;
  });

  return (
    <View style={styles.screen}>
      <ParticleField />

      <LinearGradient
        colors={["rgba(0,229,255,0.04)", "transparent", "transparent"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.4 }}
        pointerEvents="none"
      />

      <HUDHeader />

      <SemanticSidebar contact={activeContact} onDismiss={() => setActiveContact(null)} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { paddingTop: topPad, paddingBottom: bottomPad + 120 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.ringSection}>
          <Animated.View style={[styles.ringGlow, glowStyle]} />
          <IntentRing state={neoState} size={180} />
          <View style={styles.neoLabel}>
            <Text style={styles.neoTitle}>NEO</Text>
            <Text style={styles.neoSubtitle}>
              {userProfile?.name ? `BOUND TO ${userProfile.name.toUpperCase()}` : "NEURAL EXECUTIVE ORCHESTRATOR"}
            </Text>
          </View>

          <Animated.View style={[styles.commandWrap, commandStyle]}>
            <Text style={styles.commandText}>"{lastCommand}"</Text>
          </Animated.View>

          <View style={styles.bioRow}>
            <View style={styles.bioItem}>
              <Text style={styles.bioValue}>{Math.round(biometric.hrv)}</Text>
              <Text style={styles.bioLabel}>HRV</Text>
            </View>
            <View style={styles.bioDivider} />
            <View style={styles.bioItem}>
              <Text style={styles.bioValue}>{Math.round(biometric.focusScore)}%</Text>
              <Text style={styles.bioLabel}>FOCUS</Text>
            </View>
            <View style={styles.bioDivider} />
            <View style={styles.bioItem}>
              <Text style={[styles.bioValue, { color: biometric.flowState ? NEO.green : NEO.amber }]}>
                {biometric.flowState ? "ON" : "OFF"}
              </Text>
              <Text style={styles.bioLabel}>FLOW STATE</Text>
            </View>
          </View>

          <View style={styles.controlRow}>
            <Pressable
              style={({ pressed }) => [
                styles.controlBtn,
                stealthMode && styles.controlBtnActive,
                pressed && styles.pressed,
              ]}
              onPress={toggleStealth}
            >
              <Feather name="moon" size={14} color={stealthMode ? "#000" : NEO.whiteTertiary} />
              <Text style={[styles.controlBtnTxt, stealthMode && styles.controlBtnTxtActive]}>
                {stealthMode ? "STEALTH ON" : "STEALTH"}
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.controlBtn, pressed && styles.pressed]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setNeoState("processing");
                setLastCommand("Running full system scan...");
                setTimeout(() => {
                  setNeoState("passive");
                  setLastCommand("All systems nominal. No threats detected.");
                }, 3000);
              }}
            >
              <Feather name="refresh-cw" size={14} color={NEO.whiteTertiary} />
              <Text style={styles.controlBtnTxt}>SCAN</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.controlBtn, pressed && styles.pressed]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                const nextContact = CONTACTS_DATA[Math.floor(Math.random() * CONTACTS_DATA.length)];
                setActiveContact(activeContact ? null : nextContact);
              }}
            >
              <Feather name="user" size={14} color={NEO.whiteTertiary} />
              <Text style={styles.controlBtnTxt}>SIGHT</Text>
            </Pressable>
          </View>
        </View>

        {pendingAction && (
          <View style={styles.section}>
            <ActionNodeCard
              action={pendingAction}
              onApprove={handleApprove}
              onDismiss={handleDismiss}
            />
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>TODAY'S BRIEF</Text>
          <View style={styles.briefList}>
            {dailyBriefs.slice(0, 3).map((brief, idx) => (
              <View key={brief.hour} style={[styles.briefItem, idx === 1 && styles.briefItemActive]}>
                {idx === 1 && <View style={styles.briefActiveLine} />}
                <Text style={[styles.briefHour, idx === 1 && styles.briefHourActive]}>{brief.hour}</Text>
                <View style={styles.briefContent}>
                  <Text style={[styles.briefStatus, idx === 1 && styles.briefStatusActive]}>
                    {brief.status.toUpperCase()}
                  </Text>
                  <Text style={styles.briefAction} numberOfLines={2}>{brief.action}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: NEO.black,
  },
  scrollContent: {
    gap: 24,
  },
  ringSection: {
    alignItems: "center",
    paddingHorizontal: 24,
    gap: 20,
  },
  ringGlow: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: NEO.cyanGhost,
    top: -50,
    shadowColor: NEO.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 40,
  },
  neoLabel: {
    alignItems: "center",
    gap: 4,
  },
  neoTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 36,
    color: NEO.white,
    letterSpacing: 8,
  },
  neoSubtitle: {
    fontFamily: "Inter_500Medium",
    fontSize: 7,
    color: NEO.whiteTertiary,
    letterSpacing: 3,
  },
  commandWrap: {
    paddingHorizontal: 24,
    alignItems: "center",
  },
  commandText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: NEO.whiteSecondary,
    textAlign: "center",
    fontStyle: "italic",
    lineHeight: 20,
  },
  bioRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: NEO.graphiteSurface,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    gap: 24,
    width: "100%",
    borderWidth: 0.5,
    borderColor: NEO.graphiteBorder,
  },
  bioItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  bioDivider: {
    width: 0.5,
    height: 28,
    backgroundColor: NEO.graphiteBorder,
  },
  bioValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: NEO.cyan,
  },
  bioLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 7,
    color: NEO.whiteTertiary,
    letterSpacing: 1.5,
  },
  controlRow: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  controlBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    backgroundColor: NEO.graphiteSurface,
    borderRadius: 10,
    paddingVertical: 12,
    borderWidth: 0.5,
    borderColor: NEO.graphiteBorder,
  },
  controlBtnActive: {
    backgroundColor: NEO.cyan,
  },
  controlBtnTxt: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 9,
    color: NEO.whiteTertiary,
    letterSpacing: 1.5,
  },
  controlBtnTxtActive: {
    color: "#000",
  },
  pressed: { opacity: 0.75 },
  section: {
    paddingHorizontal: 20,
    gap: 12,
  },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 9,
    color: NEO.whiteTertiary,
    letterSpacing: 2.5,
  },
  briefList: {
    gap: 8,
  },
  briefItem: {
    flexDirection: "row",
    gap: 14,
    backgroundColor: NEO.graphiteSurface,
    borderRadius: 10,
    padding: 14,
    borderWidth: 0.5,
    borderColor: NEO.graphiteBorder,
    overflow: "hidden",
  },
  briefItemActive: {
    backgroundColor: NEO.graphiteElevated,
    borderColor: NEO.cyanDim,
  },
  briefActiveLine: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: NEO.cyan,
    shadowColor: NEO.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  briefHour: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    color: NEO.whiteTertiary,
    width: 50,
  },
  briefHourActive: {
    color: NEO.cyan,
  },
  briefContent: {
    flex: 1,
    gap: 2,
  },
  briefStatus: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 8,
    color: NEO.whiteDim,
    letterSpacing: 1.5,
  },
  briefStatusActive: {
    color: NEO.cyanDim,
  },
  briefAction: {
    fontFamily: "Inter_400Regular",
    fontSize: 11.5,
    color: NEO.whiteSecondary,
    lineHeight: 17,
  },
});
