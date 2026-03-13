import { Feather } from "@expo/vector-icons";
import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { NEO } from "@/constants/colors";
import { Contact } from "@/context/NEOContext";

type Props = {
  contact: Contact | null;
  onDismiss: () => void;
};

const TONE_LABELS = {
  stressed: "Stressed",
  calm: "Calm",
  neutral: "Neutral",
  energized: "Energized",
};

const TONE_COLORS = {
  stressed: NEO.amber,
  calm: NEO.green,
  neutral: NEO.whiteTertiary,
  energized: NEO.cyan,
};

export function SemanticSidebar({ contact, onDismiss }: Props) {
  const opacity = useSharedValue(0);
  const translateX = useSharedValue(40);

  useEffect(() => {
    if (contact) {
      opacity.value = withTiming(1, { duration: 300 });
      translateX.value = withTiming(0, { duration: 300 });
    } else {
      opacity.value = withTiming(0, { duration: 200 });
      translateX.value = withTiming(40, { duration: 200 });
    }
  }, [contact]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  if (!contact) return null;

  return (
    <Animated.View style={[styles.container, animStyle]}>
      <View style={styles.header}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{contact.avatar}</Text>
        </View>
        <Pressable onPress={onDismiss} style={styles.closeBtn}>
          <Feather name="x" size={12} color={NEO.whiteTertiary} />
        </Pressable>
      </View>
      <Text style={styles.name}>{contact.name}</Text>
      <Text style={styles.role}>{contact.role}</Text>
      <View style={styles.divider} />
      <View style={styles.row}>
        <Text style={styles.fieldLabel}>LAST SYNC</Text>
        <Text style={styles.fieldValue}>{contact.lastSync}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.fieldLabel}>TONE</Text>
        <View style={styles.toneRow}>
          <View style={[styles.toneDot, { backgroundColor: TONE_COLORS[contact.tone] }]} />
          <Text style={[styles.toneValue, { color: TONE_COLORS[contact.tone] }]}>
            {TONE_LABELS[contact.tone]}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    right: 16,
    top: "30%",
    width: 160,
    backgroundColor: "rgba(26, 26, 26, 0.92)",
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: NEO.graphiteBorder,
    padding: 12,
    gap: 6,
    shadowColor: NEO.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    zIndex: 200,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  avatarCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: NEO.cyanGhost,
    borderWidth: 1,
    borderColor: NEO.cyan,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 9,
    color: NEO.cyan,
    letterSpacing: 0.5,
  },
  closeBtn: {
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: NEO.white,
  },
  role: {
    fontFamily: "Inter_400Regular",
    fontSize: 10,
    color: NEO.whiteSecondary,
  },
  divider: {
    height: 0.5,
    backgroundColor: NEO.graphiteBorder,
    marginVertical: 2,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  fieldLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 7,
    color: NEO.whiteTertiary,
    letterSpacing: 1.5,
  },
  fieldValue: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    color: NEO.whiteSecondary,
  },
  toneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  toneDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  toneValue: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
  },
});
