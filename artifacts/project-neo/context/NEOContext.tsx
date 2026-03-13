import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { loadUserProfile, type UserProfile } from "@/lib/storage";

export type NEOState =
  | "passive"
  | "processing"
  | "action"
  | "alert"
  | "stealth";

export type BiometricData = {
  hrv: number;
  focusScore: number;
  stressLevel: "low" | "moderate" | "high";
  flowState: boolean;
};

export type Contact = {
  id: string;
  name: string;
  role: string;
  lastSync: string;
  tone: "calm" | "stressed" | "neutral" | "energized";
  avatar: string;
};

export type ActionNode = {
  id: string;
  title: string;
  description: string;
  cost?: string;
  type: "approve" | "dismiss" | "schedule";
};

export type NEOAlert = {
  id: string;
  module: "NEO-SIGHT" | "NEO-SYNC" | "NEO-SHIELD";
  title: string;
  body: string;
  timestamp: Date;
  priority: "low" | "medium" | "high";
  read: boolean;
};

export type DailyBrief = {
  hour: string;
  status: string;
  action: string;
};

type NEOContextType = {
  neoState: NEOState;
  setNeoState: (s: NEOState) => void;
  biometric: BiometricData;
  activeContact: Contact | null;
  setActiveContact: (c: Contact | null) => void;
  pendingAction: ActionNode | null;
  setPendingAction: (a: ActionNode | null) => void;
  alerts: NEOAlert[];
  markAlertRead: (id: string) => void;
  clearAlert: (id: string) => void;
  stealthMode: boolean;
  toggleStealth: () => void;
  unreadCount: number;
  lastCommand: string;
  setLastCommand: (cmd: string) => void;
  dailyBriefs: DailyBrief[];
  userProfile: UserProfile | null;
};

const NEOContext = createContext<NEOContextType | null>(null);

const INITIAL_BIOMETRIC: BiometricData = {
  hrv: 58,
  focusScore: 87,
  stressLevel: "low",
  flowState: true,
};

const CONTACTS: Contact[] = [
  { id: "1", name: "Sarah Chen", role: "Lead Developer", lastSync: "3 days ago", tone: "stressed", avatar: "SC" },
  { id: "2", name: "Marcus Webb", role: "CEO", lastSync: "1 hour ago", tone: "energized", avatar: "MW" },
  { id: "3", name: "Priya Nair", role: "Product Manager", lastSync: "Yesterday", tone: "calm", avatar: "PN" },
  { id: "4", name: "James Ko", role: "Design Lead", lastSync: "2 hours ago", tone: "neutral", avatar: "JK" },
];

const DAILY_BRIEFS: DailyBrief[] = [
  { hour: "08:00", status: "Wake", action: "Triaged 42 emails. 39 trash. 3 need eyes. Replies drafted based on Tuesday logic." },
  { hour: "10:00", status: "Board Meeting", action: "CEO is 5 mins late. Focus on Q3 projections first — data pre-loaded. HRV stable." },
  { hour: "12:00", status: "Lunch Gap", action: "Booked table at Nobu. High-protein menu matches your goals. Directions on watch." },
  { hour: "15:00", status: "Stealth Mode", action: "All non-emergency pings held until 16:30. Deep-work playlist active." },
  { hour: "18:30", status: "Wind Down", action: "3 follow-ups pending. Tomorrow optimized. Recovery score: 94. Sleep target: 23:00." },
];

export function NEOProvider({ children }: { children: React.ReactNode }) {
  const [neoState, setNeoState] = useState<NEOState>("passive");
  const [biometric, setBiometric] = useState<BiometricData>(INITIAL_BIOMETRIC);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    loadUserProfile().then((p) => setUserProfile(p));
  }, []);
  const [activeContact, setActiveContact] = useState<Contact | null>(null);
  const [pendingAction, setPendingAction] = useState<ActionNode | null>(null);
  const [stealthMode, setStealthMode] = useState(false);
  const [lastCommand, setLastCommand] = useState("I've handled it.");
  const [alerts, setAlerts] = useState<NEOAlert[]>([
    {
      id: "1",
      module: "NEO-SHIELD",
      title: "Location Access Attempted",
      body: "HotelApp tried to access your precise location. Obfuscated to city-level. Real coordinates protected.",
      timestamp: new Date(Date.now() - 1000 * 60 * 8),
      priority: "high",
      read: false,
    },
    {
      id: "2",
      module: "NEO-SYNC",
      title: "Meeting Rescheduled",
      body: "10AM conflict resolved. Moved to 11:15AM. Coffee ordered for Room 4B. Calendar synced.",
      timestamp: new Date(Date.now() - 1000 * 60 * 32),
      priority: "medium",
      read: false,
    },
    {
      id: "3",
      module: "NEO-SIGHT",
      title: "Flow State Detected",
      body: "HRV optimal. Context: Deep work session. All non-critical notifications suppressed for 90 minutes.",
      timestamp: new Date(Date.now() - 1000 * 60 * 90),
      priority: "low",
      read: true,
    },
  ]);

  const biometricInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    biometricInterval.current = setInterval(() => {
      setBiometric((prev) => ({
        ...prev,
        hrv: Math.max(40, Math.min(80, prev.hrv + (Math.random() - 0.5) * 3)),
        focusScore: Math.max(60, Math.min(100, prev.focusScore + (Math.random() - 0.48) * 2)),
      }));
    }, 4000);
    return () => {
      if (biometricInterval.current) clearInterval(biometricInterval.current);
    };
  }, []);

  const markAlertRead = useCallback((id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
  }, []);

  const clearAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const toggleStealth = useCallback(() => {
    setStealthMode((prev) => {
      const next = !prev;
      setNeoState(next ? "stealth" : "passive");
      setLastCommand(next ? "Stealth Mode engaged. All pings held until 16:30." : "Stealth Mode disengaged. Systems nominal.");
      return next;
    });
  }, []);

  const unreadCount = alerts.filter((a) => !a.read).length;

  return (
    <NEOContext.Provider
      value={{
        neoState,
        setNeoState,
        biometric,
        activeContact,
        setActiveContact,
        pendingAction,
        setPendingAction,
        alerts,
        markAlertRead,
        clearAlert,
        stealthMode,
        toggleStealth,
        unreadCount,
        lastCommand,
        setLastCommand,
        dailyBriefs: DAILY_BRIEFS,
        userProfile,
      }}
    >
      {children}
    </NEOContext.Provider>
  );
}

export function useNEO(): NEOContextType {
  const ctx = useContext(NEOContext);
  if (!ctx) throw new Error("useNEO must be used within NEOProvider");
  return ctx;
}

export const CONTACTS_DATA = CONTACTS;
