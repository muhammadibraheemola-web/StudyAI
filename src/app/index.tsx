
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

function ToolCard({
  emoji,
  title,
  description,
  color,
  route,
}: ToolCardProps) {
  return (
    <TouchableOpacity
      style={styles.toolCard}
      activeOpacity={0.75}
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
        const hasStarted = await AsyncStorage.getItem(
          "studyai_has_started"
        );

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
        <ActivityIndicator color="#D6B45C" style={{ marginTop: 20 }} />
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
        {/* CHRISTMAS DECORATION */}
        <View style={styles.snowDecoration}>
          <Text style={styles.snowText}>❄</Text>
          <Text style={styles.christmasDecorationText}>
            ✨ CHRISTMAS EDITION 2026 ✨
          </Text>
          <Text style={styles.snowText}>❄</Text>
        </View>

        {/* HEADER */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>
              MERRY CHRISTMAS! 🎄
            </Text>

            <View style={styles.logoRow}>
              <View style={styles.logoIcon}>
                <Text style={styles.logoStar}>✦</Text>
              </View>

              <Text style={styles.logo}>StudyAI</Text>
              <Text style={styles.logoSnow}>❄</Text>
            </View>

            <Text style={styles.subtitle}>
              Your personal AI study assistant
            </Text>
          </View>

          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => router.push("/settings")}
            activeOpacity={0.75}
          >
            <Text style={styles.settingsIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>

        {/* CHRISTMAS WELCOME CARD */}
        <View style={styles.welcomeCard}>
          <View style={styles.welcomeTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.welcomeSmall}>
                🎁 SEASON'S GREETINGS
              </Text>

              <Text style={styles.welcomeTitle}>
                Merry Christmas,{"\n"}Learner!
              </Text>

              <Text style={styles.welcomeDescription}>
                Celebrate the season and keep growing.
                Every new thing you learn is a gift to yourself.
              </Text>
            </View>

            <Text style={styles.welcomeEmoji}>🎅</Text>
          </View>

          <View style={styles.motivationLine}>
            <Text style={styles.motivationText}>
              ⭐ Learn • Grow • Shine this Christmas
            </Text>
          </View>
        </View>

        {/* CHRISTMAS MESSAGE STRIP */}
        <View style={styles.christmasStrip}>
          <Text style={styles.stripEmoji}>🎄</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.stripTitle}>
              A season of learning!
            </Text>
            <Text style={styles.stripDescription}>
              Make every study session count.
            </Text>
          </View>
          <Text style={styles.stripEmoji}>🎁</Text>
        </View>

        {/* AI ASSISTANT */}
        <TouchableOpacity
          style={styles.aiCard}
          onPress={() => router.push("/ai")}
          activeOpacity={0.85}
        >
          <View style={styles.aiHeader}>
            <View style={styles.aiIcon}>
              <Text style={styles.aiEmoji}>🤖</Text>
            </View>

            <View style={styles.aiBadge}>
              <Text style={styles.aiBadgeText}>
                AI ASSISTANT
              </Text>
            </View>
          </View>

          <Text style={styles.aiTitle}>Ask StudyAI</Text>

          <Text style={styles.aiDescription}>
            Stuck on a difficult topic? Ask questions and get
            explanations to help you understand.
          </Text>

          <View style={styles.aiButton}>
            <Text style={styles.aiButtonText}>Start learning</Text>
            <Text style={styles.aiButtonArrow}>→</Text>
          </View>
        </TouchableOpacity>

        {/* STUDY TOOLS */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Your Study Tools
            </Text>
            <Text style={styles.sectionSubtitle}>
              Everything you need in one place.
            </Text>
          </View>

          <Text style={styles.sectionEmoji}>📚</Text>
        </View>

        {/* TOOL GRID */}
        <View style={styles.grid}>
          <ToolCard
            emoji="📝"
            title="Study Notes"
            description="Write and organize notes"
            color="#174C3A"
            route="/notes"
          />

          <ToolCard
            emoji="🧠"
            title="Quiz Me"
            description="Test your knowledge"
            color="#49336E"
            route="/quiz"
          />

          <ToolCard
            emoji="🃏"
            title="Flashcards"
            description="Practice what you learn"
            color="#75501F"
            route="/flashcards"
          />

          <ToolCard
            emoji="📷"
            title="Homework"
            description="Scan and understand questions"
            color="#17513D"
            route="/scan"
          />

          <ToolCard
            emoji="🧮"
            title="Calculator"
            description="Solve maths problems"
            color="#20563C"
            route="/calculator"
          />

          <ToolCard
            emoji="📊"
            title="Progress"
            description="Track your activities"
            color="#174766"
            route="/progress"
          />

          <ToolCard
            emoji="⏱️"
            title="Focus Timer"
            description="Focus and manage study time"
            color="#17634A"
            route="/timer"
          />

          <ToolCard
            emoji="📅"
            title="Study Planner"
            description="Organize tasks and deadlines"
            color="#80512A"
            route="/planner"
          />
        </View>

        {/* MOTIVATION */}
        <View style={styles.studyBanner}>
          <View style={styles.studyBannerIcon}>
            <Text style={styles.studyBannerEmoji}>🚀</Text>
          </View>

          <View style={styles.studyBannerContent}>
            <Text style={styles.studyBannerTitle}>
              Keep moving forward!
            </Text>

            <Text style={styles.studyBannerDescription}>
              Consistent learning helps you build confidence.
              Make time for your studies today.
            </Text>

            <TouchableOpacity
              onPress={() => router.push("/progress")}
              style={styles.progressLink}
            >
              <Text style={styles.progressLinkText}>
                View my progress →
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* CHRISTMAS FOOTER */}
        <View style={styles.footer}>
          <View style={styles.footerLine} />

          <Text style={styles.footerDecor}>❄️ 🎄 ❄️</Text>

          <Text style={styles.footerBrand}>✦ StudyAI</Text>

          <Text style={styles.footerText}>
            Study smarter • Learn faster • Grow 🚀
          </Text>

          <Text style={styles.footerCopyright}>
            Merry Christmas and happy learning!
          </Text>

          <Text style={styles.footerYear}>
            CHRISTMAS EDITION 2026
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    backgroundColor: "#07130F",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingLogo: {
    color: "#D6B45C",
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
    backgroundColor: "#07130F",
  },
  screen: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 40,
  },
  snowDecoration: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 17,
    gap: 12,
  },
  snowText: {
    color: "#B9DCE8",
    fontSize: 15,
  },
  christmasDecorationText: {
    color: "#D6B45C",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 23,
  },
  greeting: {
    color: "#D6B45C",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.5,
    marginBottom: 9,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#A92F35",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 9,
  },
  logoStar: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "900",
  },
  logo: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: -1,
  },
  logoSnow: {
    color: "#B9DCE8",
    fontSize: 16,
    marginLeft: 8,
  },
  subtitle: {
    color: "#A2B5A9",
    fontSize: 12,
    marginTop: 7,
  },
  settingsButton: {
    width: 47,
    height: 47,
    borderRadius: 16,
    backgroundColor: "#14291F",
    borderWidth: 1,
    borderColor: "#365442",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  settingsIcon: {
    fontSize: 21,
  },
  welcomeCard: {
    backgroundColor: "#183D2C",
    borderWidth: 1,
    borderColor: "#52734B",
    borderRadius: 24,
    padding: 20,
    marginBottom: 14,
  },
  welcomeTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  welcomeSmall: {
    color: "#E2C36F",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  welcomeTitle: {
    color: "#FFFFFF",
    fontSize: 27,
    lineHeight: 34,
    fontWeight: "900",
  },
  welcomeDescription: {
    color: "#D1E0D3",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 9,
    maxWidth: 220,
  },
  welcomeEmoji: {
    fontSize: 54,
    marginLeft: 5,
  },
  motivationLine: {
    borderTopWidth: 1,
    borderTopColor: "#42634B",
    marginTop: 18,
    paddingTop: 13,
  },
  motivationText: {
    color: "#F0E5BD",
    fontSize: 11,
    fontWeight: "700",
  },
  christmasStrip: {
    backgroundColor: "#482127",
    borderColor: "#814044",
    borderWidth: 1,
    borderRadius: 17,
    padding: 13,
    marginBottom: 22,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  stripEmoji: {
    fontSize: 24,
  },
  stripTitle: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
  },
  stripDescription: {
    color: "#E5C9C9",
    fontSize: 10,
    marginTop: 4,
  },
  aiCard: {
    backgroundColor: "#1555A5",
    borderRadius: 25,
    padding: 21,
    marginBottom: 29,
    borderWidth: 1,
    borderColor: "#4A91D5",
    elevation: 5,
  },
  aiHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  aiIcon: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: "#3475B9",
    alignItems: "center",
    justifyContent: "center",
  },
  aiEmoji: {
    fontSize: 29,
  },
  aiBadge: {
    backgroundColor: "#0B3970",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
  },
  aiBadgeText: {
    color: "#DBEAFE",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
  },
  aiTitle: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "900",
  },
  aiDescription: {
    color: "#DCE9FF",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 7,
    marginBottom: 17,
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
    color: "#1555A5",
    fontWeight: "900",
    fontSize: 13,
  },
  aiButtonArrow: {
    color: "#1555A5",
    fontSize: 21,
    fontWeight: "900",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 17,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "900",
  },
  sectionSubtitle: {
    color: "#A0B1A5",
    fontSize: 11,
    marginTop: 5,
  },
  sectionEmoji: {
    fontSize: 27,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  toolCard: {
    width: "48.3%",
    minHeight: 166,
    backgroundColor: "#102319",
    borderWidth: 1,
    borderColor: "#294A36",
    borderRadius: 21,
    padding: 15,
    marginBottom: 13,
  },
  toolIcon: {
    width: 49,
    height: 49,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  toolEmoji: {
    fontSize: 24,
  },
  toolTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
    marginBottom: 6,
  },
  toolDescription: {
    color: "#A1B3A6",
    fontSize: 10,
    lineHeight: 16,
    paddingRight: 3,
  },
  toolArrow: {
    position: "absolute",
    right: 13,
    top: 14,
  },
  arrowText: {
    color: "#D6B45C",
    fontSize: 17,
    fontWeight: "900",
  },
  studyBanner: {
    backgroundColor: "#142C20",
    borderWidth: 1,
    borderColor: "#365B40",
    borderRadius: 22,
    padding: 17,
    marginTop: 9,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  studyBannerIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#254A34",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  studyBannerEmoji: {
    fontSize: 24,
  },
  studyBannerContent: {
    flex: 1,
  },
  studyBannerTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
    marginBottom: 6,
  },
  studyBannerDescription: {
    color: "#A9BBAE",
    fontSize: 11,
    lineHeight: 18,
  },
  progressLink: {
    marginTop: 12,
    alignSelf: "flex-start",
  },
  progressLinkText: {
    color: "#E2C36F",
    fontSize: 12,
    fontWeight: "900",
  },
  footer: {
    alignItems: "center",
    marginTop: 30,
  },
  footerLine: {
    width: 45,
    height: 3,
    borderRadius: 3,
    backgroundColor: "#A92F35",
    marginBottom: 14,
  },
  footerDecor: {
    fontSize: 19,
    marginBottom: 10,
  },
  footerBrand: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "900",
  },
  footerText: {
    color: "#A0B1A5",
    fontSize: 10,
    marginTop: 7,
  },
  footerCopyright: {
    color: "#D6B45C",
    fontSize: 10,
    marginTop: 9,
  },
  footerYear: {
    color: "#718579",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.5,
    marginTop: 9,
  },
});
