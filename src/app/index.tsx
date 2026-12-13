
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type ToolCardProps = {
  emoji: string;
  title: string;
  description: string;
  color: string;
  route: string;
};

function ToolCard({ emoji, title, description, color, route }: ToolCardProps) {
  return (
    <TouchableOpacity
      style={styles.toolCard}
      activeOpacity={0.8}
      onPress={() => router.push(route as never)}
    >
      <View style={[styles.toolIcon, { backgroundColor: color }]}>
        <Text style={styles.toolEmoji}>{emoji}</Text>
      </View>

      <Text style={styles.toolTitle}>{title}</Text>
      <Text style={styles.toolDescription}>{description}</Text>

      <View style={styles.toolArrow}>
        <Text style={styles.arrowText}>↗</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const [checkingStartup, setCheckingStartup] = useState(true);

  useEffect(() => {
    async function checkStartup() {
      try {
        const hasStarted = await AsyncStorage.getItem("studyai_has_started");

        if (hasStarted !== "true") {
          router.replace("/welcome");
          return;
        }

        setCheckingStartup(false);
      } catch (error) {
        console.log("Startup check error:", error);
        router.replace("/welcome");
      }
    }

    checkStartup();
  }, []);

  if (checkingStartup) {
    return (
      <View style={styles.loadingScreen}>
        <Text style={styles.loadingLogo}>✦</Text>
        <Text style={styles.loadingTitle}>StudyAI</Text>
        <ActivityIndicator color="#60A5FA" style={{ marginTop: 20 }} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.logoIcon}>
              <Text style={styles.logoStar}>✦</Text>
            </View>

            <View>
              <Text style={styles.logo}>StudyAI</Text>
              <Text style={styles.brandSubtitle}>YOUR LEARNING SPACE</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => router.push("/settings")}
            activeOpacity={0.75}
          >
            <Text style={styles.settingsIcon}>⚙</Text>
          </TouchableOpacity>
        </View>

        {/* WELCOME */}
        <View style={styles.welcomeSection}>
          <Text style={styles.greeting}>WELCOME BACK 👋</Text>
          <Text style={styles.welcomeTitle}>Ready to learn</Text>
          <Text style={styles.welcomeTitleBlue}>something new?</Text>
          <Text style={styles.welcomeDescription}>
            Your personal AI study assistant is ready to help you succeed.
          </Text>
        </View>

        {/* DAILY MOTIVATION */}
        <View style={styles.motivationCard}>
          <View style={styles.motivationIcon}>
            <Text style={{ fontSize: 23 }}>🎯</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.motivationTitle}>Your next step starts here</Text>
            <Text style={styles.motivationText}>
              Small study sessions. Big achievements.
            </Text>
          </View>
          <Text style={styles.motivationArrow}>✦</Text>
        </View>

        {/* DAILY STUDY CHALLENGE */}
        <TouchableOpacity
          style={styles.challengeCard}
          onPress={() => router.push("/challenge")}
          activeOpacity={0.85}
        >
          <View style={styles.challengeTop}>
            <View style={styles.challengeIcon}>
              <Text style={{ fontSize: 28 }}>⚡</Text>
            </View>

            <View style={styles.challengeBadge}>
              <Text style={styles.challengeBadgeText}>AI DAILY CHALLENGE</Text>
            </View>
          </View>

          <Text style={styles.challengeTitle}>
            Ready for today's challenge?
          </Text>

          <Text style={styles.challengeDescription}>
            Get 5 fresh AI-generated questions every day, earn points and build
            your study streak.
          </Text>

          <View style={styles.challengeButton}>
            <Text style={styles.challengeButtonText}>Start Challenge</Text>
            <Text style={styles.challengeButtonArrow}>→</Text>
          </View>
        </TouchableOpacity>

        {/* AI ASSISTANT */}
        <TouchableOpacity
          style={styles.aiCard}
          onPress={() => router.push("/ai")}
          activeOpacity={0.85}
        >
          <View style={styles.aiTop}>
            <View style={styles.aiIcon}>
              <Text style={styles.aiEmoji}>🤖</Text>
            </View>
            <View style={styles.aiBadge}>
              <Text style={styles.aiBadgeText}>POWERED BY AI</Text>
            </View>
          </View>

          <Text style={styles.aiTitle}>Ask StudyAI</Text>
          <Text style={styles.aiDescription}>
            Ask questions, understand difficult topics, and get help with your
            learning.
          </Text>

          <View style={styles.aiButton}>
            <Text style={styles.aiButtonText}>Start learning</Text>
            <Text style={styles.aiButtonArrow}>→</Text>
          </View>

          <View style={styles.aiGlowOne} />
          <View style={styles.aiGlowTwo} />
        </TouchableOpacity>

        {/* STUDY TOOLS */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Explore your tools</Text>
            <Text style={styles.sectionSubtitle}>
              Everything you need to study smarter.
            </Text>
          </View>
          <Text style={styles.sectionEmoji}>✦</Text>
        </View>

        <View style={styles.grid}>
          <ToolCard
            emoji="📝"
            title="Study Notes"
            description="Write and organize notes"
            color="#183D75"
            route="/notes"
          />

          <ToolCard
            emoji="🧠"
            title="Quiz Me"
            description="Test your knowledge"
            color="#44317C"
            route="/quiz"
          />

          <ToolCard
            emoji="🃏"
            title="Flashcards"
            description="Practice what you learn"
            color="#73502E"
            route="/flashcards"
          />

          <ToolCard
            emoji="📷"
            title="Homework"
            description="Scan and understand questions"
            color="#176080"
            route="/scan"
          />

          <ToolCard
            emoji="💡"
            title="AI Study Explainer"
            description="Understand difficult topics step by step"
            color="#2456A5"
            route="/explainer"
          />

          <ToolCard
            emoji="🧮"
            title="Calculator"
            description="Solve maths problems"
            color="#285B86"
            route="/calculator"
          />

          <ToolCard
            emoji="📊"
            title="Progress"
            description="Track your activities"
            color="#225A79"
            route="/progress"
          />

          <ToolCard
            emoji="⏱️"
            title="Focus Timer"
            description="Manage your study time"
            color="#286B70"
            route="/timer"
          />

          <ToolCard
            emoji="📅"
            title="Study Planner"
            description="Organize tasks and deadlines"
            color="#63518A"
            route="/planner"
          />
        </View>

        {/* PROGRESS BANNER */}
        <TouchableOpacity
          style={styles.progressCard}
          onPress={() => router.push("/progress")}
          activeOpacity={0.8}
        >
          <View style={styles.progressIcon}>
            <Text style={{ fontSize: 25 }}>🚀</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.progressTitle}>Keep moving forward</Text>
            <Text style={styles.progressDescription}>
              Check your learning activities and celebrate your progress.
            </Text>
            <Text style={styles.progressLink}>View my progress →</Text>
          </View>
        </TouchableOpacity>

        {/* FOOTER */}
        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerBrand}>✦ StudyAI</Text>
          <Text style={styles.footerText}>
            Study smarter • Learn faster • Grow 🚀
          </Text>
          <Text style={styles.footerCopyright}>
            Made for curious minds.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    backgroundColor: "#080F20",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingLogo: {
    color: "#60A5FA",
    fontSize: 45,
    fontWeight: "900",
  },
  loadingTitle: {
    color: "#FFFFFF",
    fontSize: 29,
    fontWeight: "900",
  },
  safeArea: {
    flex: 1,
    backgroundColor: "#080F20",
  },
  screen: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 45,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 34,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoIcon: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  logoStar: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "900",
  },
  logo: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "900",
  },
  brandSubtitle: {
    color: "#7186A8",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.4,
    marginTop: 3,
  },
  settingsButton: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#111F38",
    borderWidth: 1,
    borderColor: "#263B5C",
    alignItems: "center",
    justifyContent: "center",
  },
  settingsIcon: {
    color: "#C9D8F0",
    fontSize: 23,
  },
  welcomeSection: {
    marginBottom: 23,
  },
  greeting: {
    color: "#60A5FA",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.8,
    marginBottom: 13,
  },
  welcomeTitle: {
    color: "#FFFFFF",
    fontSize: 31,
    fontWeight: "900",
    letterSpacing: -1,
  },
  welcomeTitleBlue: {
    color: "#60A5FA",
    fontSize: 31,
    fontWeight: "900",
    letterSpacing: -1,
  },
  welcomeDescription: {
    color: "#91A3BF",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 12,
    maxWidth: 300,
  },
  motivationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111F38",
    borderWidth: 1,
    borderColor: "#263B5C",
    borderRadius: 18,
    padding: 14,
    marginBottom: 23,
  },
  motivationIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "#203D65",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  motivationTitle: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
  },
  motivationText: {
    color: "#91A3BF",
    fontSize: 10,
    marginTop: 5,
  },
  motivationArrow: {
    color: "#60A5FA",
    fontSize: 21,
    marginLeft: 7,
  },
  challengeCard: {
    backgroundColor: "#173E70",
    borderRadius: 23,
    padding: 20,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: "#3978B8",
  },
  challengeTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 17,
  },
  challengeIcon: {
    width: 53,
    height: 53,
    borderRadius: 17,
    backgroundColor: "#24558D",
    alignItems: "center",
    justifyContent: "center",
  },
  challengeBadge: {
    backgroundColor: "#102D51",
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 20,
  },
  challengeBadgeText: {
    color: "#BFDBFE",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  challengeTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "900",
  },
  challengeDescription: {
    color: "#C8DDF6",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 9,
    marginBottom: 18,
  },
  challengeButton: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 13,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  challengeButtonText: {
    color: "#173E70",
    fontSize: 13,
    fontWeight: "900",
  },
  challengeButtonArrow: {
    color: "#173E70",
    fontSize: 20,
    fontWeight: "900",
  },
  aiCard: {
    backgroundColor: "#164E9B",
    borderRadius: 25,
    padding: 21,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: "#397DD0",
    overflow: "hidden",
    elevation: 6,
  },
  aiTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 17,
  },
  aiIcon: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: "#2866B5",
    alignItems: "center",
    justifyContent: "center",
  },
  aiEmoji: {
    fontSize: 29,
  },
  aiBadge: {
    backgroundColor: "#103D78",
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  aiBadgeText: {
    color: "#DCEBFF",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  aiTitle: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "900",
  },
  aiDescription: {
    color: "#D5E6FF",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 19,
  },
  aiButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  aiButtonText: {
    color: "#164E9B",
    fontWeight: "900",
    fontSize: 13,
  },
  aiButtonArrow: {
    color: "#164E9B",
    fontSize: 20,
    fontWeight: "900",
  },
  aiGlowOne: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#FFFFFF",
    opacity: 0.035,
    right: -25,
    top: -25,
  },
  aiGlowTwo: {
    position: "absolute",
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#FFFFFF",
    opacity: 0.035,
    right: 40,
    bottom: -35,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 17,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "900",
  },
  sectionSubtitle: {
    color: "#8295B2",
    fontSize: 11,
    marginTop: 5,
  },
  sectionEmoji: {
    color: "#60A5FA",
    fontSize: 27,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  toolCard: {
    width: "48.3%",
    minHeight: 160,
    backgroundColor: "#111F38",
    borderWidth: 1,
    borderColor: "#263B5C",
    borderRadius: 21,
    padding: 15,
    marginBottom: 13,
  },
  toolIcon: {
    width: 47,
    height: 47,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },
  toolEmoji: {
    fontSize: 23,
  },
  toolTitle: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "900",
    marginBottom: 6,
  },
  toolDescription: {
    color: "#91A3BF",
    fontSize: 10,
    lineHeight: 16,
    paddingRight: 4,
  },
  toolArrow: {
    position: "absolute",
    right: 13,
    top: 13,
  },
  arrowText: {
    color: "#60A5FA",
    fontSize: 17,
    fontWeight: "900",
  },
  progressCard: {
    backgroundColor: "#111F38",
    borderWidth: 1,
    borderColor: "#2B4971",
    borderRadius: 22,
    padding: 17,
    marginTop: 10,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  progressIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#203D65",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  progressTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
  },
  progressDescription: {
    color: "#91A3BF",
    fontSize: 11,
    lineHeight: 18,
    marginTop: 6,
  },
  progressLink: {
    color: "#60A5FA",
    fontSize: 12,
    fontWeight: "900",
    marginTop: 12,
  },
  footer: {
    alignItems: "center",
    marginTop: 34,
  },
  footerLine: {
    width: 42,
    height: 3,
    borderRadius: 3,
    backgroundColor: "#3B82F6",
    marginBottom: 15,
  },
  footerBrand: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900",
  },
  footerText: {
    color: "#91A3BF",
    fontSize: 10,
    marginTop: 8,
  },
  footerCopyright: {
    color: "#647B9E",
    fontSize: 10,
    marginTop: 9,
  },
});
