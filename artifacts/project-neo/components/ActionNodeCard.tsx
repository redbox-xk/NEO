import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { NEO } from "@/constants/colors";
import { ActionNode } from "@/context/NEOContext";

type Props = {
  action: ActionNode;
  onApprove: () => void;
  onDismiss: () => void;
};

export function ActionNodeCard({ action, onApprove, onDismiss }: Props) {
  const borderOpacity = useSharedValue(0.4);

  useEffect(() => {
    borderOpacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.sine) }),
        withTiming(0.3, { duration: 1200, easing: Easing.inOut(Easing.sine) })
      ),
      -1,
      false
    );
  }, []);

  const borderStyle = useAnimatedStyle(() => ({
    opacity: borderOpacity.value,
  }));

  return (
    <View style={styles.wrapper}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.border, borderStyle]} />
      <View style={styles.inner}>
        <View style={styles.header}>
          <View style={styles.dot} />
          <Text style={styles.label}>ACTION NODE</Text>
        </View>
        <Text style={styles.title}>{action.title}</Text>
        <Text style={styles.desc}>{action.description}</Text>
        {action.cost && (
          <Text style={styles.cost}>{action.cost}</Text>
        )}
        <View style={styles.buttons}>
          <Pressable
            style={({ pressed }) => [styles.approveBtn, pressed && styles.pressed]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              onApprove();
            }}
          >
            <Feather name="check" size={14} color="#000" />
            <Text style={styles.approveTxt}>CONFIRM</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.dismissBtn, pressed && styles.pressed]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onDismiss();
            }}
          >
            <Feather name="x" size={14} color={NEO.whiteTertiary} />
            <Text style={styles.dismissTxt}>DISMISS</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 20,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: NEO.graphiteSurface,
  },
  border: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: NEO.cyan,
  },
  inner: {
    padding: 16,
    gap: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: NEO.cyan,
    shadowColor: NEO.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  label: {
    fontFamily: "Inter_500Medium",
    fontSize: 8,
    color: NEO.cyan,
    letterSpacing: 2,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: NEO.white,
  },
  desc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: NEO.whiteSecondary,
    lineHeight: 19,
  },
  cost: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: NEO.cyan,
  },
  buttons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  approveBtn: {
    flex: 1,
    backgroundColor: NEO.cyan,
    borderRadius: 8,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  dismissBtn: {
    flex: 1,
    backgroundColor: NEO.graphiteElevated,
    borderRadius: 8,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 0.5,
    borderColor: NEO.graphiteBorder,
  },
  pressed: {
    opacity: 0.75,
  },
  approveTxt: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    color: "#000",
    letterSpacing: 1.5,
  },
  dismissTxt: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    color: NEO.whiteTertiary,
    letterSpacing: 1.5,
  },
});
