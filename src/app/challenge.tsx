
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { askGroq } from "../services/groq";

type Question = {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
};

function getToday() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getYesterday() {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function parseQuestions(response: string): Question[] {
  const cleaned = response.trim().replace(/```json/gi, "").replace(/```/g, "");
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");

  if (start === -1 || end === -1) {
    throw new Error("StudyAI could not find the questions.");
  }

  const parsed = JSON.parse(cleaned.substring(start, end + 1));

  if (!Array.isArray(parsed) || parsed.length !== 5) {
    throw new Error("StudyAI did not generate exactly five questions.");
  }

  const valid = parsed.every(
    (item: any) =>
      typeof item.question === "string" &&
      Array.isArray(item.options) &&
      item.options.length === 4 &&
      item.options.every((option: any) => typeof option === "string") &&
      typeof item.answer === "string" &&
      item.options.some(
        (option: string) =>
          option.trim().toLowerCase() === item.answer.trim().toLowerCase()
      ) &&
      typeof item.explanation === "string"
  );

  if (!valid) {
    throw new Error("The generated questions have an invalid format.");
  }

  return parsed;
}

export default function ChallengeScreen() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [score, setScore] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [finished, setFinished] = useState(false);
  const [completedToday, setCompletedToday] = useState(false);
  const [totalPoints, setTotalPoints] = useState(0);
  const [streak, setStreak] = useState(0);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    loadChallenge();

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  async function loadChallenge() {
    try {
      setLoading(true);
      setError("");

      const today = getToday();

      const savedPoints = await AsyncStorage.getItem("studyai_daily_points");
      const savedStreak = await AsyncStorage.getItem("studyai_daily_streak");
      const doneDate = await AsyncStorage.getItem("studyai_challenge_done_date");

      setTotalPoints(Number(savedPoints || 0));
      setStreak(Number(savedStreak || 0));

      if (doneDate === today) {
        setCompletedToday(true);
        setFinished(true);
        return;
      }

      const cacheKey = `studyai_challenge_questions_${today}`;
      const cached = await AsyncStorage.getItem(cacheKey);

      if (cached) {
        const savedQuestions = parseQuestions(cached);
        setQuestions(savedQuestions);
        return;
      }

      const prompt = `
You are the question generator for StudyAI.

Generate exactly FIVE new multiple-choice study questions for today: ${today}.

Requirements:
- Mix Mathematics, English, Biology, Chemistry, Physics, Geography and General Knowledge.
- Suitable for secondary school students.
- Make the questions interesting and educational.
- Include four answer options per question.
- Only one option must be correct.
- Include a short explanation.
- Return ONLY valid JSON. No Markdown or extra text.

Use this exact format:
[
  {
    "question": "Question goes here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": "Correct option",
    "explanation": "Short explanation."
  }
]
`;

      const response = await askGroq(prompt);

      if (!response || response.startsWith("Unable to connect")) {
        throw new Error(response || "Could not connect to StudyAI AI.");
      }

      const generatedQuestions = parseQuestions(response);

      await AsyncStorage.setItem(
        cacheKey,
        JSON.stringify(generatedQuestions)
      );

      setQuestions(generatedQuestions);
    } catch (err: any) {
      console.error("Daily challenge error:", err);
      setError(err?.message || "Could not generate today's challenge.");
    } finally {
      setLoading(false);
    }
  }

  async function finishChallenge(finalScore: number) {
    try {
      const today = getToday();
      const yesterday = getYesterday();

      const savedPoints = Number(
        (await AsyncStorage.getItem("studyai_daily_points")) || 0
      );

      const lastDate = await AsyncStorage.getItem(
        "studyai_challenge_last_date"
      );

      const savedStreak = Number(
        (await AsyncStorage.getItem("studyai_daily_streak")) || 0
      );

      const newStreak =
        lastDate === today
          ? savedStreak
          : lastDate === yesterday
            ? savedStreak + 1
            : 1;

      const newTotalPoints = savedPoints + finalScore;

      await AsyncStorage.multiSet([
        ["studyai_daily_points", String(newTotalPoints)],
        ["studyai_daily_streak", String(newStreak)],
        ["studyai_challenge_last_date", today],
        ["studyai_challenge_done_date", today],
      ]);

      setTotalPoints(newTotalPoints);
      setStreak(newStreak);
      setFinished(true);
    } catch (err) {
      console.error("Could not save challenge progress:", err);
      setError("Your result could not be saved. Please try again.");
    }
  }

  function selectAnswer(option: string) {
    if (selected || finished) return;

    setSelected(option);
    setShowExplanation(true);

    const currentQuestion = questions[questionIndex];

    const isCorrect =
      option.trim().toLowerCase() ===
      currentQuestion.answer.trim().toLowerCase();

    const newScore = isCorrect ? score + 10 : score;

    if (isCorrect) setScore(newScore);

    timeoutRef.current = setTimeout(() => {
      if (questionIndex < questions.length - 1) {
        setQuestionIndex((previous) => previous + 1);
        setSelected("");
        setShowExplanation(false);
      } else {
        finishChallenge(newScore);
      }
    }, 1600);
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#38BDF8" />
        <Text style={styles.loadingTitle}>
          Creating your daily challenge...
        </Text>
        <Text style={styles.loadingText}>
          StudyAI is preparing five fresh questions for you.
        </Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.bigEmoji}>⚠️</Text>
        <Text style={styles.title}>Challenge unavailable</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.primaryButton} onPress={loadChallenge}>
          <Text style={styles.primaryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (completedToday) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.bigEmoji}>🏆</Text>
        <Text style={styles.title}>Challenge completed!</Text>
        <Text style={styles.subtitle}>
          Great work! Your next daily challenge will be available tomorrow.
        </Text>
        <View style={styles.statsCard}>
          <Text style={styles.statLabel}>TOTAL POINTS</Text>
          <Text style={styles.statNumber}>{totalPoints}</Text>
          <Text style={styles.statLabel}>CURRENT STREAK</Text>
          <Text style={styles.statNumber}>🔥 {streak} days</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (finished) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.bigEmoji}>🎉</Text>
        <Text style={styles.title}>Challenge complete!</Text>
        <Text style={styles.subtitle}>You finished all five questions.</Text>
        <View style={styles.statsCard}>
          <Text style={styles.statLabel}>TODAY'S SCORE</Text>
          <Text style={styles.statNumber}>{score}/50</Text>
          <Text style={styles.statLabel}>TOTAL POINTS</Text>
          <Text style={styles.statNumber}>{totalPoints}</Text>
          <Text style={styles.statLabel}>CURRENT STREAK</Text>
          <Text style={styles.statNumber}>🔥 {streak} days</Text>
        </View>
        <Text style={styles.tomorrowText}>
          Come back tomorrow for five new questions!
        </Text>
      </SafeAreaView>
    );
  }

  const currentQuestion = questions[questionIndex];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.heading}>⚡ Daily Challenge</Text>
          <Text style={styles.subtitle}>
            Test your knowledge every day.
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.smallStat}>
            <Text style={styles.smallStatLabel}>POINTS</Text>
            <Text style={styles.smallStatValue}>{score}</Text>
          </View>
          <View style={styles.smallStat}>
            <Text style={styles.smallStatLabel}>STREAK</Text>
            <Text style={styles.smallStatValue}>🔥 {streak}</Text>
          </View>
          <View style={styles.smallStat}>
            <Text style={styles.smallStatLabel}>QUESTION</Text>
            <Text style={styles.smallStatValue}>{questionIndex + 1}/5</Text>
          </View>
        </View>

        <View style={styles.progressBackground}>
          <View
            style={[
              styles.progressFill,
              { width: `${((questionIndex + 1) / 5) * 100}%` },
            ]}
          />
        </View>

        <View style={styles.questionCard}>
          <Text style={styles.questionNumber}>
            QUESTION {questionIndex + 1}
          </Text>
          <Text style={styles.questionText}>
            {currentQuestion.question}
          </Text>

          {currentQuestion.options.map((option, index) => {
            const isCorrect =
              option.trim().toLowerCase() ===
              currentQuestion.answer.trim().toLowerCase();

            const isSelected = selected === option;

            return (
              <TouchableOpacity
                key={`${questionIndex}-${index}`}
                style={[
                  styles.option,
                  isSelected && isCorrect && styles.correctOption,
                  isSelected && !isCorrect && styles.wrongOption,
                  showExplanation && isCorrect && styles.correctOption,
                ]}
                disabled={!!selected}
                onPress={() => selectAnswer(option)}
              >
                <Text style={styles.optionText}>
                  {String.fromCharCode(65 + index)}. {option}
                </Text>
                {showExplanation && isCorrect && (
                  <Text style={styles.answerIcon}>✓</Text>
                )}
              </TouchableOpacity>
            );
          })}

          {showExplanation && (
            <View style={styles.explanationBox}>
              <Text style={styles.explanationTitle}>
                {selected.trim().toLowerCase() ===
                currentQuestion.answer.trim().toLowerCase()
                  ? "Correct! +10 points"
                  : "Not quite! Keep learning."}
              </Text>
              <Text style={styles.explanationText}>
                {currentQuestion.explanation}
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.footer}>
          Five questions • 10 points each • New challenge every day
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#050B18" },
  content: { padding: 22, paddingBottom: 40 },
  center: {
    flex: 1,
    backgroundColor: "#050B18",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  header: { marginBottom: 24 },
  heading: { color: "#FFFFFF", fontSize: 28, fontWeight: "bold" },
  subtitle: {
    color: "#94A3B8",
    fontSize: 15,
    textAlign: "center",
    marginTop: 10,
    lineHeight: 23,
  },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 20 },
  smallStat: {
    flex: 1,
    backgroundColor: "#111C30",
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
  },
  smallStatLabel: { color: "#94A3B8", fontSize: 10, fontWeight: "bold" },
  smallStatValue: {
    color: "#38BDF8",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 6,
  },
  progressBackground: {
    height: 8,
    backgroundColor: "#1E293B",
    borderRadius: 10,
    marginBottom: 22,
    overflow: "hidden",
  },
  progressFill: {
    height: 8,
    backgroundColor: "#38BDF8",
    borderRadius: 10,
  },
  questionCard: {
    backgroundColor: "#111C30",
    padding: 20,
    borderRadius: 20,
  },
  questionNumber: {
    color: "#38BDF8",
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 14,
  },
  questionText: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "bold",
    lineHeight: 30,
    marginBottom: 22,
  },
  option: {
    backgroundColor: "#1E293B",
    borderWidth: 1,
    borderColor: "#334155",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  optionText: { color: "#FFFFFF", fontSize: 15, flex: 1 },
  correctOption: { backgroundColor: "#064E3B", borderColor: "#10B981" },
  wrongOption: { backgroundColor: "#7F1D1D", borderColor: "#EF4444" },
  answerIcon: {
    color: "#34D399",
    fontSize: 20,
    fontWeight: "bold",
    marginLeft: 10,
  },
  explanationBox: {
    backgroundColor: "#0B253B",
    padding: 15,
    borderRadius: 12,
    marginTop: 10,
  },
  explanationTitle: {
    color: "#38BDF8",
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 7,
  },
  explanationText: { color: "#CBD5E1", fontSize: 14, lineHeight: 21 },
  footer: {
    color: "#64748B",
    fontSize: 12,
    textAlign: "center",
    marginTop: 22,
  },
  bigEmoji: { fontSize: 55, marginBottom: 18 },
  title: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
  },
  loadingTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "bold",
    marginTop: 20,
  },
  loadingText: {
    color: "#94A3B8",
    fontSize: 14,
    textAlign: "center",
    marginTop: 10,
  },
  errorText: {
    color: "#FCA5A5",
    textAlign: "center",
    lineHeight: 22,
    marginTop: 15,
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: "#0284C7",
    paddingVertical: 15,
    paddingHorizontal: 35,
    borderRadius: 12,
    marginTop: 25,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  statsCard: {
    width: "100%",
    backgroundColor: "#111C30",
    padding: 22,
    borderRadius: 18,
    marginTop: 25,
    alignItems: "center",
  },
  statLabel: {
    color: "#94A3B8",
    fontSize: 11,
    fontWeight: "bold",
    marginTop: 12,
  },
  statNumber: {
    color: "#38BDF8",
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 5,
  },
  tomorrowText: {
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 20,
  },
});
