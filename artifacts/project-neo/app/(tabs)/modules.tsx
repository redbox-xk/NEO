import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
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
  withTiming,
} from "react-native-reanimated";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NEO } from "@/constants/colors";
import { useNEO } from "@/context/NEOContext";

type Module = {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  icon: string;
  color: string;
  statusLabel: string;
  active: boolean;
  stats: { label: string; value: string }[];
};

const MODULES: Module[] = [
  {
    id: "sight",
    name: "NEO-SIGHT",
    subtitle: "Perception Engine",
    description: "Monitors your screen, workflow patterns, and bio-rhythms. Detects when you're stuck and surfaces relevant context automatically.",
    icon: "eye",
    color: NEO.cyan,
    statusLabel: "ACTIVE — MONITORING",
    active: true,
    stats: [
      { label: "CONTEXT PULLS", value: "127" },
      { label: "FLOW DETECTIONS", value: "14" },
      { label: "INTERVENTIONS", value: "3" },
    ],
  },
  {
    id: "sync",
    name: "NEO-SYNC",
    subtitle: "Space-Time Logistics",
    description: "Manages your day's space-time. Calculates travel windows, monitors weather, and resolves scheduling conflicts before they happen.",
    icon: "clock",
    color: NEO.green,
    statusLabel: "ACTIVE — 2 TASKS QUEUED",
    active: true,
    stats: [
      { label: "CONFLICTS RESOLVED", value: "9" },
      { label: "HOURS RECLAIMED", value: "4.5" },
      { label: "BOOKINGS MADE", value: "6" },
    ],
  },
  {
    id: "shield",
    name: "NEO-SHIELD",
    subtitle: "Integrity Enforcement",
    description: "Your digital bodyguard. Obfuscates real data from trackers and provides you with the exact results you need. Privacy is non-negotiable.",
    icon: "shield",
    color: NEO.amber,
    statusLabel: "ACTIVE — GUARDIAN MODE",
    active: true,
    stats: [
      { label: "THREATS BLOCKED", value: "284" },
      { label: "DATA OBFUSCATIONS", value: "41" },
      { label: "TRACKERS DEFEATED", value: "19" },
    ],
  },
];

type ModuleCardProps = {
  mod: Module;
};

function ModuleCard({ mod }: ModuleCardProps) {
  const [expanded, setExpanded] = useState(false);
  const height = useSharedValue(0);

  const toggleExpand = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpanded((prev) => {
      const next = !prev;
      height.value = withTiming(next ? 1 : 0, { duration: 300 });
      return next;
    });
  };

  const expandStyle = useAnimatedStyle(() => ({
    maxHeight: height.value * 300,
    opacity: height.value,
    overflow: "hidden",
  }));

  return (
    <Pressable
      style={({ pressed }) => [styles.moduleCard, pressed && styles.pressed]}
      onPress={toggleExpand}
    >
      <LinearGradient
        colors={[`${mod.color}08`, "transparent"]}
        style={[StyleSheet.absoluteFill, { borderRadius: 14 }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <View style={styles.moduleHeader}>
        <View style={[styles.moduleIconWrap, { backgroundColor: `${mod.color}15` }]}>
          <Feather name={mod.icon as any} size={20} color={mod.color} />
        </View>
        <View style={styles.moduleInfo}>
          <Text style={[styles.moduleName, { color: mod.color }]}>{mod.name}</Text>
          <Text style={styles.moduleSubtitle}>{mod.subtitle}</Text>
        </View>
        <View style={styles.moduleRight}>
          <View style={[styles.activeBadge, { backgroundColor: `${mod.color}20` }]}>
            <View style={[styles.activeDot, { backgroundColor: mod.color }]} />
            <Text style={[styles.activeText, { color: mod.color }]}>ON</Text>
          </View>
          <Feather name={expanded ? "chevron-up" : "chevron-down"} size={14} color={NEO.whiteTertiary} />
        </View>
      </View>

      <View style={styles.statsRow}>
        {mod.stats.map((stat) => (
          <View key={stat.label} style={styles.statItem}>
            <Text style={[styles.statValue, { color: mod.color }]}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      <Animated.View style={expandStyle}>
        <View style={[styles.expandedContent, { borderTopColor: NEO.graphiteBorder }]}>
          <Text style={styles.expandedDesc}>{mod.description}</Text>
          <View style={[styles.statusPill, { backgroundColor: `${mod.color}15` }]}>
            <View style={[styles.statusPillDot, { backgroundColor: mod.color }]} />
            <Text style={[styles.statusPillText, { color: mod.color }]}>{mod.statusLabel}</Text>
          </View>
          <Pressable
            style={({ pressed }) => [
              styles.configBtn,
              { borderColor: mod.color },
              pressed && styles.pressed,
            ]}
          >
            <Feather name="sliders" size={12} color={mod.color} />
            <Text style={[styles.configBtnTxt, { color: mod.color }]}>CONFIGURE</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Pressable>
  );
}

export default function ModulesScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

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
          <Text style={styles.pageTitle}>MODULES</Text>
          <Text style={styles.pageSubtitle}>Omega Ascent Framework</Text>
        </View>

        <View style={styles.systemCard}>
          <View style={styles.systemRow}>
            <View style={styles.systemDot} />
            <Text style={styles.systemStatus}>ALL SYSTEMS OPERATIONAL</Text>
          </View>
          <View style={styles.systemMetrics}>
            <View style={styles.sysMetric}>
              <Text style={styles.sysMetricVal}>3/3</Text>
              <Text style={styles.sysMetricLabel}>MODULES ACTIVE</Text>
            </View>
            <View style={styles.sysMetricDivider} />
            <View style={styles.sysMetric}>
              <Text style={styles.sysMetricVal}>99.7%</Text>
              <Text style={styles.sysMetricLabel}>UPTIME</Text>
            </View>
            <View style={styles.sysMetricDivider} />
            <View style={styles.sysMetric}>
              <Text style={styles.sysMetricVal}>12ms</Text>
              <Text style={styles.sysMetricLabel}>LATENCY</Text>
            </View>
          </View>
        </View>

        <View style={styles.modulesList}>
          {MODULES.map((mod) => (
            <ModuleCard key={mod.id} mod={mod} />
          ))}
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
  content: {
    paddingHorizontal: 20,
    gap: 20,
  },
  pageHeader: {
    gap: 4,
  },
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
  systemCard: {
    backgroundColor: NEO.graphiteSurface,
    borderRadius: 14,
    padding: 16,
    gap: 14,
    borderWidth: 0.5,
    borderColor: NEO.graphiteBorder,
  },
  systemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  systemDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: NEO.green,
    shadowColor: NEO.green,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  systemStatus: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    color: NEO.green,
    letterSpacing: 2,
  },
  systemMetrics: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  sysMetric: {
    alignItems: "center",
    gap: 2,
    flex: 1,
  },
  sysMetricVal: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: NEO.white,
  },
  sysMetricLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 7,
    color: NEO.whiteTertiary,
    letterSpacing: 1.2,
  },
  sysMetricDivider: {
    width: 0.5,
    height: 28,
    backgroundColor: NEO.graphiteBorder,
  },
  modulesList: {
    gap: 12,
  },
  moduleCard: {
    backgroundColor: NEO.graphiteSurface,
    borderRadius: 14,
    padding: 16,
    gap: 16,
    borderWidth: 0.5,
    borderColor: NEO.graphiteBorder,
    overflow: "hidden",
  },
  pressed: { opacity: 0.8 },
  moduleHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  moduleIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  moduleInfo: {
    flex: 1,
    gap: 2,
  },
  moduleName: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    letterSpacing: 1,
  },
  moduleSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: NEO.whiteSecondary,
  },
  moduleRight: {
    alignItems: "center",
    gap: 6,
  },
  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  activeDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  activeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 8,
    letterSpacing: 1,
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "space-between",
  },
  statItem: {
    flex: 1,
    backgroundColor: NEO.graphiteLight,
    borderRadius: 8,
    padding: 10,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  statLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 6.5,
    color: NEO.whiteTertiary,
    letterSpacing: 0.8,
    textAlign: "center",
  },
  expandedContent: {
    borderTopWidth: 0.5,
    paddingTop: 14,
    gap: 12,
  },
  expandedDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 12.5,
    color: NEO.whiteSecondary,
    lineHeight: 19,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  statusPillDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  statusPillText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 8,
    letterSpacing: 1.5,
  },
  configBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    borderWidth: 0.5,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  configBtnTxt: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 9,
    letterSpacing: 1.5,
  },
});
