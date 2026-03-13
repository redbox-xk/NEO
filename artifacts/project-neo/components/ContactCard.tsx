import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { NEO } from "@/constants/colors";
import { Contact } from "@/context/NEOContext";

type Props = {
  contact: Contact;
  onPress: () => void;
  isActive: boolean;
};

const TONE_COLORS = {
  stressed: NEO.amber,
  calm: NEO.green,
  neutral: NEO.whiteTertiary,
  energized: NEO.cyan,
};

const TONE_LABELS = {
  stressed: "Stressed",
  calm: "Calm",
  neutral: "Neutral",
  energized: "Energized",
};

export function ContactCard({ contact, onPress, isActive }: Props) {
  const toneColor = TONE_COLORS[contact.tone];

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        isActive && styles.activeContainer,
        pressed && styles.pressed,
      ]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
    >
      <View style={[styles.avatar, isActive && styles.activeAvatar]}>
        <Text style={[styles.avatarText, isActive && styles.activeAvatarText]}>
          {contact.avatar}
        </Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{contact.name}</Text>
        <Text style={styles.role}>{contact.role}</Text>
      </View>
      <View style={styles.right}>
        <View style={[styles.toneDot, { backgroundColor: toneColor }]} />
        <Text style={[styles.tone, { color: toneColor }]}>{TONE_LABELS[contact.tone]}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: NEO.graphiteSurface,
    borderRadius: 12,
    padding: 14,
    gap: 12,
    borderWidth: 0.5,
    borderColor: NEO.graphiteBorder,
  },
  activeContainer: {
    backgroundColor: NEO.graphiteElevated,
    borderColor: NEO.cyan,
  },
  pressed: { opacity: 0.8 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: NEO.graphiteLight,
    borderWidth: 1,
    borderColor: NEO.graphiteBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  activeAvatar: {
    borderColor: NEO.cyan,
    backgroundColor: NEO.cyanGhost,
  },
  avatarText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    color: NEO.whiteTertiary,
    letterSpacing: 0.5,
  },
  activeAvatarText: {
    color: NEO.cyan,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: NEO.white,
  },
  role: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: NEO.whiteSecondary,
  },
  right: {
    alignItems: "flex-end",
    gap: 3,
  },
  toneDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  tone: {
    fontFamily: "Inter_500Medium",
    fontSize: 9,
    letterSpacing: 0.5,
  },
});
