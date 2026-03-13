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
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ContactCard } from "@/components/ContactCard";
import { NEO } from "@/constants/colors";
import { CONTACTS_DATA, Contact, useNEO } from "@/context/NEOContext";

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

const NEO_INSIGHTS: Record<string, string> = {
  "1": "Sarah is under load. Her commit frequency dropped 40% this week. Recommend async communication. Avoid sync calls before noon.",
  "2": "Marcus is in high-energy state. This is the optimal window for pitching bold ideas. He responds 3x faster on ambitious proposals.",
  "3": "Priya is calm and receptive. Good moment for roadmap discussions. She's 2 days post-travel — energy fully recovered.",
  "4": "James is steady. He prefers visual communication. Send mockups, not text walls. Last creative peak: Tuesday afternoons.",
};

export default function ContactsScreen() {
  const insets = useSafeAreaInsets();
  const { activeContact, setActiveContact } = useNEO();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const selected = CONTACTS_DATA.find((c) => c.id === selectedId);

  const handleSelect = (contact: Contact) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (selectedId === contact.id) {
      setSelectedId(null);
      setActiveContact(null);
    } else {
      setSelectedId(contact.id);
      setActiveContact(contact);
    }
  };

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
          <Text style={styles.pageTitle}>NEO-SYNC</Text>
          <Text style={styles.pageSubtitle}>Semantic Contact Intelligence</Text>
        </View>

        <View style={styles.overviewGrid}>
          {["stressed", "calm", "energized", "neutral"].map((tone) => {
            const count = CONTACTS_DATA.filter((c) => c.tone === tone).length;
            const color = TONE_COLORS[tone as keyof typeof TONE_COLORS];
            return (
              <View key={tone} style={[styles.toneCard, { borderColor: `${color}40` }]}>
                <Text style={[styles.toneCount, { color }]}>{count}</Text>
                <Text style={styles.toneLabel}>{TONE_LABELS[tone as keyof typeof TONE_LABELS].toUpperCase()}</Text>
              </View>
            );
          })}
        </View>

        {selected && (
          <View style={styles.insightCard}>
            <LinearGradient
              colors={[`${TONE_COLORS[selected.tone]}08`, "transparent"]}
              style={[StyleSheet.absoluteFill, { borderRadius: 14 }]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
            <View style={styles.insightHeader}>
              <View style={[styles.insightAvatar, { borderColor: TONE_COLORS[selected.tone] }]}>
                <Text style={[styles.insightAvatarText, { color: TONE_COLORS[selected.tone] }]}>
                  {selected.avatar}
                </Text>
              </View>
              <View style={styles.insightInfo}>
                <Text style={styles.insightName}>{selected.name}</Text>
                <Text style={[styles.insightTone, { color: TONE_COLORS[selected.tone] }]}>
                  {TONE_LABELS[selected.tone]} — {selected.role}
                </Text>
              </View>
              <Pressable onPress={() => { setSelectedId(null); setActiveContact(null); }}>
                <Feather name="x" size={16} color={NEO.whiteTertiary} />
              </Pressable>
            </View>
            <View style={styles.insightBody}>
              <View style={styles.insightLabel}>
                <Feather name="zap" size={10} color={NEO.cyan} />
                <Text style={styles.insightLabelText}>NEO INSIGHT</Text>
              </View>
              <Text style={styles.insightText}>{NEO_INSIGHTS[selected.id]}</Text>
            </View>
            <View style={styles.insightMeta}>
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>LAST SYNC</Text>
                <Text style={styles.metaValue}>{selected.lastSync}</Text>
              </View>
              <Pressable style={styles.syncBtn}>
                <Feather name="refresh-cw" size={11} color={NEO.cyan} />
                <Text style={styles.syncBtnText}>SYNC NOW</Text>
              </Pressable>
            </View>
          </View>
        )}

        <View style={styles.listSection}>
          <Text style={styles.sectionLabel}>YOUR NETWORK</Text>
          <View style={styles.contactsList}>
            {CONTACTS_DATA.map((contact) => (
              <ContactCard
                key={contact.id}
                contact={contact}
                isActive={selectedId === contact.id}
                onPress={() => handleSelect(contact)}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: NEO.black },
  content: { paddingHorizontal: 20, gap: 20 },
  pageHeader: { gap: 4 },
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
  overviewGrid: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  toneCard: {
    flex: 1,
    minWidth: "44%",
    backgroundColor: NEO.graphiteSurface,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    gap: 4,
    borderWidth: 0.5,
  },
  toneCount: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
  },
  toneLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 7,
    color: NEO.whiteTertiary,
    letterSpacing: 1.5,
  },
  insightCard: {
    backgroundColor: NEO.graphiteSurface,
    borderRadius: 14,
    padding: 16,
    gap: 14,
    borderWidth: 0.5,
    borderColor: NEO.graphiteBorder,
    overflow: "hidden",
  },
  insightHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  insightAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: NEO.graphiteLight,
  },
  insightAvatarText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    letterSpacing: 0.5,
  },
  insightInfo: { flex: 1, gap: 2 },
  insightName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: NEO.white,
  },
  insightTone: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
  },
  insightBody: {
    backgroundColor: NEO.graphiteLight,
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  insightLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  insightLabelText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 7.5,
    color: NEO.cyan,
    letterSpacing: 2,
  },
  insightText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12.5,
    color: NEO.whiteSecondary,
    lineHeight: 19,
  },
  insightMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metaItem: { gap: 2 },
  metaLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 7,
    color: NEO.whiteTertiary,
    letterSpacing: 1.5,
  },
  metaValue: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: NEO.white,
  },
  syncBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: NEO.cyanGhost,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 0.5,
    borderColor: NEO.cyanDim,
  },
  syncBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 9,
    color: NEO.cyan,
    letterSpacing: 1.5,
  },
  listSection: { gap: 10 },
  sectionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 8,
    color: NEO.whiteTertiary,
    letterSpacing: 2.5,
  },
  contactsList: { gap: 8 },
});
