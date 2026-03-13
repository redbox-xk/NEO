import React, { useEffect } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { NEOState } from "@/context/NEOContext";
import { NEO as Colors } from "@/constants/colors";

type Props = {
  state: NEOState;
  size?: number;
  style?: ViewStyle;
};

export function IntentRing({ state, size = 120, style }: Props) {
  const pulse1 = useSharedValue(1);
  const pulse2 = useSharedValue(1);
  const pulse3 = useSharedValue(1);
  const coreGlow = useSharedValue(0.8);

  const getColor = () => {
    switch (state) {
      case "action": return Colors.cyan;
      case "processing": return Colors.cyan;
      case "alert": return Colors.amber;
      case "stealth": return Colors.whiteDim;
      default: return Colors.cyan;
    }
  };

  useEffect(() => {
    cancelAnimation(pulse1);
    cancelAnimation(pulse2);
    cancelAnimation(pulse3);
    cancelAnimation(coreGlow);

    if (state === "passive") {
      const dur = 2800;
      pulse1.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: dur }),
          withTiming(1, { duration: dur })
        ),
        -1,
        false
      );
      pulse2.value = withDelay(600, withRepeat(
        withSequence(
          withTiming(1.1, { duration: dur }),
          withTiming(1, { duration: dur })
        ),
        -1,
        false
      ));
      pulse3.value = withDelay(1200, withRepeat(
        withSequence(
          withTiming(1.15, { duration: dur }),
          withTiming(1, { duration: dur })
        ),
        -1,
        false
      ));
      coreGlow.value = withRepeat(
        withSequence(
          withTiming(1, { duration: dur }),
          withTiming(0.5, { duration: dur })
        ),
        -1,
        false
      );
    } else if (state === "processing") {
      const d = 550;
      pulse1.value = withRepeat(
        withSequence(withTiming(1.09, { duration: d }), withTiming(1, { duration: d })),
        -1, false
      );
      pulse2.value = withDelay(180, withRepeat(
        withSequence(withTiming(1.16, { duration: d }), withTiming(1, { duration: d })),
        -1, false
      ));
      pulse3.value = withDelay(360, withRepeat(
        withSequence(withTiming(1.23, { duration: d }), withTiming(1, { duration: d })),
        -1, false
      ));
      coreGlow.value = withRepeat(
        withSequence(withTiming(1, { duration: d }), withTiming(0.2, { duration: d })),
        -1, false
      );
    } else if (state === "action") {
      const d = 380;
      pulse1.value = withRepeat(
        withSequence(withTiming(1.1, { duration: d }), withTiming(1, { duration: d })),
        -1, false
      );
      pulse2.value = withDelay(126, withRepeat(
        withSequence(withTiming(1.18, { duration: d }), withTiming(1, { duration: d })),
        -1, false
      ));
      pulse3.value = withDelay(252, withRepeat(
        withSequence(withTiming(1.26, { duration: d }), withTiming(1, { duration: d })),
        -1, false
      ));
      coreGlow.value = withRepeat(
        withSequence(withTiming(1, { duration: 180 }), withTiming(0.15, { duration: 180 })),
        -1, false
      );
    } else if (state === "alert") {
      const d = 280;
      pulse1.value = withRepeat(
        withSequence(withTiming(1.07, { duration: d }), withTiming(1, { duration: d })),
        -1, false
      );
      pulse2.value = withRepeat(
        withSequence(withTiming(1.14, { duration: d + 100 }), withTiming(1, { duration: d + 100 })),
        -1, false
      );
      coreGlow.value = withRepeat(
        withSequence(withTiming(1, { duration: d }), withTiming(0.15, { duration: d })),
        -1, false
      );
    } else if (state === "stealth") {
      pulse1.value = withTiming(1, { duration: 800 });
      pulse2.value = withTiming(1, { duration: 800 });
      pulse3.value = withTiming(1, { duration: 800 });
      coreGlow.value = withRepeat(
        withSequence(
          withTiming(0.3, { duration: 4000 }),
          withTiming(0.1, { duration: 4000 })
        ),
        -1, false
      );
    }
  }, [state]);

  const ringColor = getColor();
  const half = size / 2;

  const ring1Style = useAnimatedStyle(() => ({
    transform: [{ scale: pulse1.value }],
    opacity: 0.55,
  }));
  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: pulse2.value }],
    opacity: 0.3,
  }));
  const ring3Style = useAnimatedStyle(() => ({
    transform: [{ scale: pulse3.value }],
    opacity: 0.15,
  }));
  const coreStyle = useAnimatedStyle(() => ({
    opacity: coreGlow.value,
  }));

  return (
    <View style={[{ width: size, height: size, alignItems: "center", justifyContent: "center" }, style]}>
      <Animated.View
        style={[
          styles.ring,
          {
            width: size,
            height: size,
            borderRadius: half,
            borderColor: ringColor,
            borderWidth: 1,
          },
          ring3Style,
        ]}
      />
      <Animated.View
        style={[
          styles.ring,
          {
            position: "absolute",
            width: size * 0.78,
            height: size * 0.78,
            borderRadius: (size * 0.78) / 2,
            borderColor: ringColor,
            borderWidth: 1.2,
          },
          ring2Style,
        ]}
      />
      <Animated.View
        style={[
          styles.ring,
          {
            position: "absolute",
            width: size * 0.56,
            height: size * 0.56,
            borderRadius: (size * 0.56) / 2,
            borderColor: ringColor,
            borderWidth: 1.5,
          },
          ring1Style,
        ]}
      />
      <Animated.View
        style={[
          {
            position: "absolute",
            width: size * 0.18,
            height: size * 0.18,
            borderRadius: (size * 0.18) / 2,
            backgroundColor: ringColor,
            shadowColor: ringColor,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 1,
            shadowRadius: 12,
            elevation: 12,
          },
          coreStyle,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    position: "absolute",
  },
});
