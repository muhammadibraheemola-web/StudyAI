
import { router } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { askGroq } from "../services/groq";

const LEVELS = ["JSS 1–3", "SS1", "SS2", "SS3", "General"];

export default function ExplainerScreen() {
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("SS1");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  async function explainTopic() {
    if (!topic.trim()) {
      setAnswer("Please enter a topic you want to understand.");
      return;
    }

    setLoading(true);
    setAnswer("");

    const prompt = `
You are StudyAI, a friendly and patient Nigerian school tutor.

Explain this topic: ${topic.trim()}
Student's class level: ${level}

Use this exact structure:

1. SIMPLE EXPLANATION
Explain the topic in clear, easy language suitable for the student's level.

2. IMPORTANT POINTS
List the most important things to remember.

3. EXAMPLES
Give at least two useful examples.

4. PRACTICE QUESTIONS
Give three questions for the student to try.

5. QUICK SUMMARY
Summarize the topic in a few sentences.

Make the explanation accurate, educational and easy to understand.
Use headings and clear formatting.
`;

    try {
      const result = await askGroq(prompt);
      setAnswer(result || "StudyAI could not generate an explanation. Please try again.");
    } catch (error) {
      setAnswer("Unable to connect to StudyAI. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backText}>← Back to StudyAI</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <View style={styles.iconBox}>
              <Text style={styles.icon}>💡</Text>
            </View>
            <Text style={styles.title}>AI Study Explainer</Text>
            <Text style={styles.subtitle}>
              Understand difficult topics with simple explanations,
              examples and practice questions.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>What do you want to learn?</Text>

            <TextInput
              style={styles.topicInput}
              placeholder="Example: Photosynthesis, Algebra, Osmosis..."
              placeholderTextColor="#7186A8"
              value={topic}
              onChangeText={setTopic}
              multiline
            />

            <Text style={styles.label}>Choose your class level</Text>

            <View style={styles.levelContainer}>
              {LEVELS.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.levelButton,
                    level === item && styles.selectedLevel,
                  ]}
                  onPress={() => setLevel(item)}
                >
                  <Text
                    style={[
                      styles.levelText,
                      level === item && styles.selectedLevelText,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[
                styles.generateButton,
                loading && styles.disabledButton,
              ]}
              onPress={explainTopic}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.generateText}>
                  ✦ Explain this topic
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {loading && (
            <View style={styles.loadingCard}>
              <ActivityIndicator color="#60A5FA" size="large" />
              <Text style={styles.loadingText}>
                StudyAI is preparing your explanation...
              </Text>
            </View>
          )}

          {!!answer && !loading && (
            <View style={styles.answerCard}>
              <Text style={styles.answerTitle}>
                ✨ Your Study Explanation
              </Text>
              <View style={styles.answerDivider} />
              <Text selectable style={styles.answerText}>
                {answer}
              </Text>

              <TouchableOpacity
                style={styles.tryAgainButton}
                onPress={explainTopic}
              >
                <Text style={styles.tryAgainText}>↻ Try again</Text>
              </TouchableOpacity>
            </View>
          )}

          <Text style={styles.footer}>
            Study smarter • Learn faster • Grow 🚀
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#080F20",
  },
  container: {
    padding: 20,
    paddingBottom: 45,
  },
  backButton: {
    alignSelf: "flex-start",
    backgroundColor: "#111F38",
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 11,
    marginBottom: 25,
  },
  backText: {
    color: "#60A5FA",
    fontSize: 13,
    fontWeight: "800",
  },
  header: {
    alignItems: "center",
    marginBottom: 27,
  },
  iconBox: {
    width: 72,
    height: 72,
    borderRadius: 23,
    backgroundColor: "#183D75",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  icon: {
    fontSize: 36,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "900",
  },
  subtitle: {
    color: "#91A3BF",
    textAlign: "center",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 9,
    maxWidth: 310,
  },
  card: {
    backgroundColor: "#111F38",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#263B5C",
    padding: 18,
  },
  label: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "900",
    marginBottom: 12,
  },
  topicInput: {
    minHeight: 105,
    backgroundColor: "#080F20",
    borderWidth: 1,
    borderColor: "#304767",
    borderRadius: 14,
    padding: 14,
    color: "#FFFFFF",
    fontSize: 13,
    textAlignVertical: "top",
    marginBottom: 23,
  },
  levelContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
    marginBottom: 24,
  },
  levelButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#080F20",
    borderWidth: 1,
    borderColor: "#304767",
  },
  selectedLevel: {
    backgroundColor: "#164E9B",
    borderColor: "#60A5FA",
  },
  levelText: {
    color: "#AFC0D9",
    fontSize: 11,
    fontWeight: "800",
  },
  selectedLevelText: {
    color: "#FFFFFF",
  },
  generateButton: {
    backgroundColor: "#2563EB",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
  },
  disabledButton: {
    opacity: 0.65,
  },
  generateText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 14,
  },
  loadingCard: {
    backgroundColor: "#111F38",
    borderRadius: 18,
    padding: 25,
    marginTop: 20,
    alignItems: "center",
  },
  loadingText: {
    color: "#AFC0D9",
    marginTop: 13,
    fontSize: 12,
  },
  answerCard: {
    backgroundColor: "#111F38",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#2B4971",
    padding: 18,
    marginTop: 22,
  },
  answerTitle: {
    color: "#60A5FA",
    fontSize: 17,
    fontWeight: "900",
  },
  answerDivider: {
    height: 1,
    backgroundColor: "#304767",
    marginVertical: 15,
  },
  answerText: {
    color: "#E0EAF8",
    fontSize: 13,
    lineHeight: 23,
  },
  tryAgainButton: {
    backgroundColor: "#203D65",
    padding: 13,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },
  tryAgainText: {
    color: "#FFFFFF",
    fontWeight: "900",
  },
  footer: {
    color: "#7186A8",
    fontSize: 10,
    textAlign: "center",
    marginTop: 30,
  },
});
