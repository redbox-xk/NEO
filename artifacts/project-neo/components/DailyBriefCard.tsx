import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { NEO } from "@/constants/colors";
import { DailyBrief } from "@/context/NEOContext";

type Props = {
  brief: DailyBrief;
  isCurrent?: boolean;
};

export function DailyBriefCard({ brief, isCurrent }: Props) {
  return (
    <View style={[styles.container, isCurrent && styles.currentContainer]}>
      {isCurrent && <View style={styles.activeLine} />}
      <View style={styles.leftCol}>
        <Text style={[styles.hour, isCurrent && styles.hourActive]}>{brief.hour}</Text>
        <Text style={[styles.status, isCurrent && styles.statusActive]}>{brief.status.toUpperCase()}</Text>
      </View>
      <View style={styles.rightCol}>
        <Text style={[styles.action, isCurrent && styles.actionActive]}>{brief.action}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 14,
    backgroundColor: NEO.graphiteSurface,
    borderRadius: 10,
    padding: 14,
    borderWidth: 0.5,
    borderColor: NEO.graphiteBorder,
    overflow: "hidden",
  },
  currentContainer: {
    backgroundColor: NEO.graphiteElevated,
    borderColor: NEO.cyanDim,
  },
  activeLine: {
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
  leftCol: {
    width: 56,
    gap: 2,
  },
  rightCol: {
    flex: 1,
  },
  hour: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    color: NEO.whiteTertiary,
  },
  hourActive: {
    color: NEO.cyan,
  },
  status: {
    fontFamily: "Inter_500Medium",
    fontSize: 7,
    color: NEO.whiteDim,
    letterSpacing: 1.2,
  },
  statusActive: {
    color: NEO.cyanDim,
  },
  action: {
    fontFamily: "Inter_400Regular",
    fontSize: 11.5,
    color: NEO.whiteSecondary,
    lineHeight: 17,
  },
  actionActive: {
    color: NEO.white,
  },
});
