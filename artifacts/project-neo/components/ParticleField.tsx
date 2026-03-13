import React, { useEffect } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { NEO } from "@/constants/colors";

const { width: W, height: H } = Dimensions.get("window");

type Particle = {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
  maxOpacity: number;
};

function generateParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * W,
    y: Math.random() * H,
    size: Math.random() * 2 + 0.5,
    delay: Math.floor(Math.random() * 4000),
    duration: 3000 + Math.floor(Math.random() * 4000),
    maxOpacity: Math.random() * 0.35 + 0.05,
  }));
}

const PARTICLES = generateParticles(20);

type ParticleDotProps = {
  particle: Particle;
};

function ParticleDot({ particle }: ParticleDotProps) {
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(
      particle.delay,
      withRepeat(
        withSequence(
          withTiming(particle.maxOpacity, { duration: particle.duration / 2 }),
          withTiming(0, { duration: particle.duration / 2 })
        ),
        -1,
        false
      )
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          left: particle.x,
          top: particle.y,
          width: particle.size,
          height: particle.size,
          borderRadius: particle.size / 2,
          backgroundColor: NEO.cyan,
        },
        animStyle,
      ]}
    />
  );
}

export function ParticleField() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {PARTICLES.map((p) => (
        <ParticleDot key={p.id} particle={p} />
      ))}
    </View>
  );
}
