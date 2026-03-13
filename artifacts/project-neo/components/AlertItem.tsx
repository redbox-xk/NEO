import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { NEO } from "@/constants/colors";
import { NEOAlert } from "@/context/NEOContext";

type Props = {
  alert: NEOAlert;
  onPress: () => void;
  onDismiss: () => void;
};

const MODULE_COLORS = {
  "NEO-SIGHT": NEO.cyan,
  "NEO-SYNC": NEO.green,
  "NEO-SHIELD": NEO.amber,
};

const MODULE_ICONS: Record<string, string> = {
  "NEO-SIGHT": "eye",
  "NEO-SYNC": "clock",
  "NEO-SHIELD": "shield",
};

function formatTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function AlertItem({ alert, onPress, onDismiss }: Props) {
  const color = MODULE_COLORS[alert.module];
  const iconName = MODULE_ICONS[alert.module] as any;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        !alert.read && styles.unread,
        pressed && styles.pressed,
      ]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
    >
      <View style={[styles.iconWrap, { backgroundColor: `${color}15` }]}>
        <Feather name={iconName} size={16} color={color} />
      </View>
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={[styles.module, { color }]}>{alert.module}</Text>
          <Text style={styles.time}>{formatTime(alert.timestamp)}</Text>
        </View>
        <Text style={styles.title}>{alert.title}</Text>
        <Text style={styles.body} numberOfLines={2}>{alert.body}</Text>
      </View>
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onDismiss();
        }}
        style={styles.dismissBtn}
        hitSlop={8}
      >
        <Feather name="x" size={13} color={NEO.whiteTertiary} />
      </Pressable>
      {!alert.read && <View style={[styles.unreadDot, { backgroundColor: color }]} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: NEO.graphiteSurface,
    borderRadius: 12,
    padding: 14,
    gap: 12,
    borderWidth: 0.5,
    borderColor: NEO.graphiteBorder,
  },
  unread: {
    backgroundColor: NEO.graphiteElevated,
  },
  pressed: {
    opacity: 0.8,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  content: {
    flex: 1,
    gap: 3,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  module: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 8,
    letterSpacing: 2,
  },
  time: {
    fontFamily: "Inter_400Regular",
    fontSize: 9,
    color: NEO.whiteTertiary,
  },
  title: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: NEO.white,
  },
  body: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: NEO.whiteSecondary,
    lineHeight: 16,
  },
  dismissBtn: {
    padding: 2,
  },
  unreadDot: {
    position: "absolute",
    left: -4,
    top: "50%",
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
