import React, { useEffect, useRef, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NEO } from "@/constants/colors";
import { useNEO } from "@/context/NEOContext";


function getStateLabel(state: string): string {
  switch (state) {
    case "passive": return "MONITORING";
    case "processing": return "PROCESSING";
    case "action": return "EXECUTING";
    case "alert": return "INTEGRITY ALERT";
    case "stealth": return "STEALTH MODE";
    default: return "ONLINE";
  }
}

function getStateColor(state: string): string {
  switch (state) {
    case "alert": return NEO.amber;
    case "stealth": return NEO.whiteTertiary;
    default: return NEO.cyan;
  }
}

export function HUDHeader() {
  const insets = useSafeAreaInsets();
  const { neoState, biometric, unreadCount } = useNEO();
  const [time, setTime] = useState("");
  const dotOpacity = useSharedValue(1);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    dotOpacity.value = withTiming(0, { duration: 600 });
    const t = setTimeout(() => {
      dotOpacity.value = withTiming(1, { duration: 600 });
    }, 600);
    return () => clearTimeout(t);
  }, [neoState]);

  const dotStyle = useAnimatedStyle(() => ({
    opacity: dotOpacity.value,
    backgroundColor: getStateColor(neoState),
  }));

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topPad + 12 }]}>
      <View style={styles.row}>
        <View style={styles.leftBlock}>
          <Text style={styles.timeText}>{time}</Text>
          <View style={styles.stateRow}>
            <Animated.View style={[styles.stateDot, dotStyle]} />
            <Text style={[styles.stateText, { color: getStateColor(neoState) }]}>
              {getStateLabel(neoState)}
            </Text>
          </View>
        </View>

        <View style={styles.rightBlock}>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>HRV</Text>
            <Text style={[styles.metricValue, { color: biometric.hrv > 50 ? NEO.green : NEO.amber }]}>
              {Math.round(biometric.hrv)}
            </Text>
          </View>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>FOCUS</Text>
            <Text style={[styles.metricValue, { color: biometric.focusScore > 75 ? NEO.cyan : NEO.amber }]}>
              {Math.round(biometric.focusScore)}%
            </Text>
          </View>
          {unreadCount > 0 && (
            <View style={styles.alertBadge}>
              <Text style={styles.alertBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
      <View style={styles.divider} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    paddingHorizontal: 20,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingBottom: 10,
  },
  leftBlock: {
    gap: 2,
  },
  timeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 22,
    color: NEO.white,
    letterSpacing: 0.5,
  },
  stateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  stateDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  stateText: {
    fontFamily: "Inter_500Medium",
    fontSize: 9,
    letterSpacing: 2,
  },
  rightBlock: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  metricRow: {
    alignItems: "center",
    gap: 1,
  },
  metricLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 7,
    color: NEO.whiteTertiary,
    letterSpacing: 1.5,
  },
  metricValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    letterSpacing: 0.5,
  },
  alertBadge: {
    backgroundColor: NEO.amber,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 18,
    alignItems: "center",
  },
  alertBadgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    color: "#000",
  },
  divider: {
    height: 0.5,
    backgroundColor: NEO.graphiteBorder,
  },
});
