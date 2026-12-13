import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { isProUser } from "../services/pro";

export default function ProScreen() {
  const [isPro, setIsPro] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadProStatus = useCallback(async () => {
    try {
      setLoading(true);

      const status = await isProUser();

      setIsPro(status);
    } catch (error) {
      console.log("❌ Could not load Pro status:", error);
      setIsPro(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProStatus();
    }, [loadProStatus])
  );

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Back */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.proBadge}>
            <Text style={styles.proBadgeText}>⭐ STUDYAI PRO</Text>
          </View>

          <Text style={styles.title}>
            {isPro ? "You're a Pro Student" : "Learn Without Limits"}
          </Text>

          <Text style={styles.subtitle}>
            {isPro
              ? "Your StudyAI Pro features are connected to this account."
              : "Get more from StudyAI with powerful tools designed to help you learn, practice, and improve."}
          </Text>
        </View>

        {/* Account Status */}
        <View style={styles.statusCard}>
          <View style={styles.statusIcon}>
            <Text style={styles.statusIconText}>
              {isPro ? "⭐" : "👤"}
            </Text>
          </View>

          <View style={styles.statusContent}>
            <Text style={styles.statusLabel}>CURRENT PLAN</Text>

            <Text style={styles.statusTitle}>
              {loading
                ? "Checking..."
                : isPro
                ? "StudyAI Pro"
                : "StudyAI Free"}
            </Text>

            <Text style={styles.statusDescription}>
              {loading
                ? "Checking your account status..."
                : isPro
                ? "Your account has Pro access."
                : "You're currently using the free StudyAI experience."}
            </Text>
          </View>
        </View>

        {/* Main Pro Card */}
        <View style={styles.mainCard}>
          <View style={styles.starCircle}>
            <Text style={styles.star}>⭐</Text>
          </View>

          <Text style={styles.mainTitle}>
            {isPro
              ? "Your Pro Experience"
              : "Upgrade Your Study Experience"}
          </Text>

          <Text style={styles.mainDescription}>
            {isPro
              ? "You have access to the StudyAI Pro experience. More powerful learning tools can be added to your account as Pro features are released."
              : "StudyAI Pro is being prepared with more powerful AI tools, increased limits, and advanced learning features."}
          </Text>

          <View style={styles.divider} />

          <Feature
            icon="🤖"
            title="More AI Help"
            text="Get more opportunities to ask StudyAI questions and understand difficult topics."
          />

          <Feature
            icon="📸"
            title="More Homework Help"
            text="Use the Homework Scanner more often when you need help."
          />

          <Feature
            icon="📝"
            title="More Quizzes"
            text="Create more practice quizzes to prepare for tests and exams."
          />

          <Feature
            icon="🧠"
            title="More Flashcards"
            text="Generate more flashcards for revision and memorization."
          />

          <Feature
            icon="📊"
            title="Advanced Progress"
            text="Get deeper insights into your StudyAI learning activity."
          />
        </View>

        {/* Free vs Pro */}
        <View style={styles.compareCard}>
          <Text style={styles.compareTitle}>Free vs Pro</Text>

          <View style={styles.compareHeader}>
            <Text style={[styles.compareText, styles.featureColumn]}>
              Feature
            </Text>

            <Text style={styles.columnTitle}>Free</Text>
            <Text style={styles.columnTitle}>Pro</Text>
          </View>

          <CompareRow
            feature="AI Help"
            free="✓"
            pro="More"
          />

          <CompareRow
            feature="Homework Scanner"
            free="✓"
            pro="More"
          />

          <CompareRow
            feature="Quizzes"
            free="✓"
            pro="More"
          />

          <CompareRow
            feature="Flashcards"
            free="✓"
            pro="More"
          />

          <CompareRow
            feature="Progress"
            free="✓"
            pro="Advanced"
          />
        </View>

        {/* Coming Soon */}
        {!isPro && (
          <View style={styles.priceCard}>
            <View style={styles.smallProBadge}>
              <Text style={styles.smallProBadgeText}>⭐ PRO</Text>
            </View>

            <Text style={styles.priceTitle}>Coming Soon</Text>

            <Text style={styles.priceDescription}>
              StudyAI Pro is not available for purchase yet. We're working on
              making the Pro experience ready for students.
            </Text>

            <TouchableOpacity
              style={styles.notifyButton}
              onPress={() => {}}
              activeOpacity={0.8}
            >
              <Text style={styles.notifyText}>🚀 Pro Coming Soon</Text>
            </TouchableOpacity>

            <Text style={styles.noPaymentText}>
              No payment is required right now.
            </Text>
          </View>
        )}

        {/* Pro Active Card */}
        {isPro && (
          <View style={styles.activeCard}>
            <Text style={styles.activeIcon}>⭐</Text>

            <Text style={styles.activeTitle}>
              StudyAI Pro is Active
            </Text>

            <Text style={styles.activeDescription}>
              Your Pro status is connected to this account.
            </Text>
          </View>
        )}

        {/* Trust */}
        <View style={styles.trustCard}>
          <Text style={styles.trustIcon}>🔒</Text>

          <View style={styles.trustTextContainer}>
            <Text style={styles.trustTitle}>Your Study Data</Text>

            <Text style={styles.trustDescription}>
              Your StudyAI activity stays connected to your account so your
              progress can follow you across your sessions.
            </Text>
          </View>
        </View>

        <Text style={styles.footer}>
          Study smarter. Learn faster. 🚀
        </Text>
      </ScrollView>
    </View>
  );
}

function Feature({
  icon,
  title,
  text,
}: {
  icon: string;
  title: string;
  text: string;
}) {
  return (
    <View style={styles.feature}>
      <View style={styles.iconBox}>
        <Text style={styles.icon}>{icon}</Text>
      </View>

      <View style={styles.featureContent}>
        <Text style={styles.featureTitle}>{title}</Text>

        <Text style={styles.featureDescription}>{text}</Text>
      </View>

      <Text style={styles.check}>✓</Text>
    </View>
  );
}

function CompareRow({
  feature,
  free,
  pro,
}: {
  feature: string;
  free: string;
  pro: string;
}) {
  return (
    <View style={styles.compareRow}>
      <Text style={[styles.compareText, styles.featureColumn]}>
        {feature}
      </Text>

      <Text style={styles.freeValue}>{free}</Text>

      <Text style={styles.proValue}>{pro}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050B18",
  },

  content: {
    padding: 20,
    paddingBottom: 50,
  },

  backButton: {
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingHorizontal: 4,
    marginBottom: 22,
  },

  backText: {
    color: "#94A3B8",
    fontSize: 16,
    fontWeight: "700",
  },

  hero: {
    alignItems: "center",
    marginBottom: 28,
  },

  proBadge: {
    backgroundColor: "#172554",
    borderWidth: 1,
    borderColor: "#3B82F6",
    borderRadius: 22,
    paddingVertical: 9,
    paddingHorizontal: 16,
    marginBottom: 18,
  },

  proBadgeText: {
    color: "#BFDBFE",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.2,
  },

  title: {
    color: "#F8FAFC",
    fontSize: 36,
    fontWeight: "900",
    textAlign: "center",
    lineHeight: 42,
    marginBottom: 12,
  },

  subtitle: {
    color: "#94A3B8",
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    maxWidth: 440,
  },

  statusCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0B1220",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#1E293B",
    padding: 18,
    marginBottom: 18,
  },

  statusIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#172554",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },

  statusIconText: {
    fontSize: 23,
  },

  statusContent: {
    flex: 1,
  },

  statusLabel: {
    color: "#64748B",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.2,
    marginBottom: 4,
  },

  statusTitle: {
    color: "#F8FAFC",
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 4,
  },

  statusDescription: {
    color: "#94A3B8",
    fontSize: 12,
    lineHeight: 18,
  },

  mainCard: {
    backgroundColor: "#0B1220",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#1E293B",
    padding: 22,
    marginBottom: 18,
  },

  starCircle: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: "#172554",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  star: {
    fontSize: 27,
  },

  mainTitle: {
    color: "#F8FAFC",
    fontSize: 22,
    fontWeight: "900",
    marginBottom: 9,
  },

  mainDescription: {
    color: "#94A3B8",
    fontSize: 14,
    lineHeight: 21,
  },

  divider: {
    height: 1,
    backgroundColor: "#1E293B",
    marginVertical: 20,
  },

  feature: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#111C31",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },

  icon: {
    fontSize: 21,
  },

  featureContent: {
    flex: 1,
  },

  featureTitle: {
    color: "#F8FAFC",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 4,
  },

  featureDescription: {
    color: "#94A3B8",
    fontSize: 13,
    lineHeight: 19,
  },

  check: {
    color: "#38BDF8",
    fontSize: 20,
    fontWeight: "900",
    marginLeft: 8,
  },

  compareCard: {
    backgroundColor: "#0B1220",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#1E293B",
    padding: 20,
    marginBottom: 18,
  },

  compareTitle: {
    color: "#F8FAFC",
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 18,
  },

  compareHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },

  compareRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#172033",
  },

  compareText: {
    color: "#CBD5E1",
    fontSize: 13,
  },

  featureColumn: {
    flex: 1,
  },

  columnTitle: {
    width: 62,
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "800",
  },

  freeValue: {
    width: 62,
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 13,
    fontWeight: "800",
  },

  proValue: {
    width: 62,
    textAlign: "center",
    color: "#38BDF8",
    fontSize: 13,
    fontWeight: "900",
  },

  priceCard: {
    backgroundColor: "#0F172A",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#334155",
    padding: 25,
    alignItems: "center",
    marginBottom: 18,
  },

  smallProBadge: {
    backgroundColor: "#172554",
    borderRadius: 18,
    paddingVertical: 7,
    paddingHorizontal: 12,
    marginBottom: 12,
  },

  smallProBadgeText: {
    color: "#BFDBFE",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1,
  },

  priceTitle: {
    color: "#F8FAFC",
    fontSize: 27,
    fontWeight: "900",
    marginBottom: 9,
  },

  priceDescription: {
    color: "#94A3B8",
    textAlign: "center",
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 20,
    maxWidth: 400,
  },

  notifyButton: {
    width: "100%",
    backgroundColor: "#2563EB",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
  },

  notifyText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900",
  },

  noPaymentText: {
    color: "#64748B",
    fontSize: 11,
    marginTop: 11,
    textAlign: "center",
  },

  activeCard: {
    backgroundColor: "#102A1F",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#22C55E",
    padding: 25,
    alignItems: "center",
    marginBottom: 18,
  },

  activeIcon: {
    fontSize: 34,
    marginBottom: 10,
  },

  activeTitle: {
    color: "#F8FAFC",
    fontSize: 22,
    fontWeight: "900",
    marginBottom: 8,
    textAlign: "center",
  },

  activeDescription: {
    color: "#A7F3D0",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },

  trustCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0B1220",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#1E293B",
    padding: 18,
    marginBottom: 25,
  },

  trustIcon: {
    fontSize: 25,
    marginRight: 14,
  },

  trustTextContainer: {
    flex: 1,
  },

  trustTitle: {
    color: "#F8FAFC",
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 4,
  },

  trustDescription: {
    color: "#64748B",
    fontSize: 12,
    lineHeight: 18,
  },

  footer: {
    color: "#64748B",
    textAlign: "center",
    fontSize: 13,
    fontWeight: "700",
  },
});