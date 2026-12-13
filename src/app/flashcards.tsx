import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { askGroq } from "../services/groq";
import { addProgress } from "../services/progress";

type Difficulty = "Easy" | "Medium" | "Hard";

type Flashcard = {
  question: string;
  answer: string;
};

export default function FlashcardsScreen() {
  const [topic, setTopic] = useState("");
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [current, setCurrent] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(false);

  // Pro settings
  const [difficulty, setDifficulty] =
    useState<Difficulty>("Medium");
  const [cardCount, setCardCount] = useState(10);

  // Smart Review
  const [reviewStatus, setReviewStatus] = useState<
    Record<number, "gotit" | "practice">
  >({});

  // Shuffle
  const [isShuffled, setIsShuffled] = useState(false);

  async function generateCards() {
    if (!topic.trim()) {
      Alert.alert("Enter a topic", "Please enter a topic first.");
      return;
    }

    setLoading(true);
    setCards([]);
    setCurrent(0);
    setShowAnswer(false);
    setReviewStatus({});

    const prompt = `
Create exactly ${cardCount} educational flashcards about "${topic.trim()}".

Difficulty level: ${difficulty}

Return ONLY valid JSON.

Format:

[
  {
    "question": "Question here",
    "answer": "Answer here"
  }
]

Rules:
- Exactly ${cardCount} flashcards.
- Every card must have a question and answer.
- Difficulty must be ${difficulty}.
- Keep answers clear, accurate, and educational.
- Make them appropriate for students.
- Do not use markdown.
- Do not include anything before or after the JSON.
`;

    try {
      const response = await askGroq(prompt);

      const cleaned = response
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

      const parsed = JSON.parse(cleaned);

      if (!Array.isArray(parsed)) {
        throw new Error("Invalid flashcard data.");
      }

      const validCards: Flashcard[] = parsed
        .filter(
          (card: any) =>
            card &&
            typeof card.question === "string" &&
            typeof card.answer === "string"
        )
        .slice(0, cardCount);

      if (validCards.length !== cardCount) {
        throw new Error(
          `StudyAI did not generate ${cardCount} valid cards.`
        );
      }

      setCards(validCards);

      try {
        await addProgress("flashcard");
      } catch (error) {
        console.log(
          "Could not save flashcard progress:",
          error
        );
      }
    } catch (error) {
      console.log("Flashcard error:", error);

      Alert.alert(
        "Flashcards Error",
        "StudyAI could not generate the flashcards. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function shuffleCards() {
    if (cards.length === 0) return;

    const shuffled = [...cards];

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [shuffled[i], shuffled[j]] = [
        shuffled[j],
        shuffled[i],
      ];
    }

    setCards(shuffled);
    setCurrent(0);
    setShowAnswer(false);
    setReviewStatus({});
    setIsShuffled(true);
  }

  function nextCard() {
    if (current < cards.length - 1) {
      setCurrent((previous) => previous + 1);
      setShowAnswer(false);
    }
  }

  function previousCard() {
    if (current > 0) {
      setCurrent((previous) => previous - 1);
      setShowAnswer(false);
    }
  }

  function markCard(
    status: "gotit" | "practice"
  ) {
    setReviewStatus((previous) => ({
      ...previous,
      [current]: status,
    }));

    setShowAnswer(true);
  }

  function restart() {
    setCards([]);
    setCurrent(0);
    setShowAnswer(false);
    setTopic("");
    setReviewStatus({});
    setIsShuffled(false);
  }

  function getReviewCount(
    status: "gotit" | "practice"
  ) {
    return Object.values(reviewStatus).filter(
      (value) => value === status
    ).length;
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingEmoji}>🃏</Text>

        <ActivityIndicator
          size="large"
          color="#38BDF8"
        />

        <Text style={styles.loading}>
          Creating your flashcards...
        </Text>

        <Text style={styles.loadingSubtext}>
          StudyAI is preparing your {difficulty.toLowerCase()}-level
          study cards.
        </Text>
      </View>
    );
  }

  if (cards.length > 0) {
    const card = cards[current];

    const gotItCount = getReviewCount("gotit");
    const practiceCount = getReviewCount("practice");

    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>
          🃏 AI Flashcards
        </Text>

        <Text style={styles.proBadge}>
          ⭐ STUDYAI PRO
        </Text>

        <Text style={styles.progress}>
          Card {current + 1} of {cards.length}
        </Text>

        <Text style={styles.topicText}>
          Topic: {topic}
        </Text>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>
              {gotItCount}
            </Text>
            <Text style={styles.statLabel}>
              ✅ Got it
            </Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statNumber}>
              {practiceCount}
            </Text>
            <Text style={styles.statLabel}>
              🔁 Practice
            </Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statNumber}>
              {cards.length - Object.keys(reviewStatus).length}
            </Text>
            <Text style={styles.statLabel}>
              ⏳ Remaining
            </Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() =>
            setShowAnswer((previous) => !previous)
          }
          style={[
            styles.card,
            showAnswer
              ? styles.answerCard
              : styles.questionCard,
          ]}
        >
          <Text style={styles.cardLabel}>
            {showAnswer
              ? "💡 ANSWER"
              : "❓ QUESTION"}
          </Text>

          <Text style={styles.cardText}>
            {showAnswer
              ? card.answer
              : card.question}
          </Text>

          <Text style={styles.tapText}>
            Tap the card to{" "}
            {showAnswer
              ? "see the question"
              : "reveal the answer"}
          </Text>
        </TouchableOpacity>

        {showAnswer && (
          <View style={styles.reviewSection}>
            <Text style={styles.reviewTitle}>
              🧠 Smart Review
            </Text>

            <Text style={styles.reviewSubtitle}>
              How well did you know this?
            </Text>

            <View style={styles.reviewButtons}>
              <TouchableOpacity
                style={[
                  styles.reviewButton,
                  styles.practiceButton,
                  reviewStatus[current] ===
                    "practice" &&
                    styles.selectedButton,
                ]}
                onPress={() =>
                  markCard("practice")
                }
              >
                <Text style={styles.reviewButtonText}>
                  🔁 Need Practice
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.reviewButton,
                  styles.gotItButton,
                  reviewStatus[current] ===
                    "gotit" &&
                    styles.selectedButton,
                ]}
                onPress={() =>
                  markCard("gotit")
                }
              >
                <Text style={styles.reviewButtonText}>
                  ✅ Got It
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.navigation}>
          <TouchableOpacity
            style={[
              styles.navButton,
              current === 0 &&
                styles.disabledButton,
            ]}
            disabled={current === 0}
            onPress={previousCard}
          >
            <Text style={styles.navText}>
              ⬅ Previous
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.navButton,
              current === cards.length - 1 &&
                styles.disabledButton,
            ]}
            disabled={
              current === cards.length - 1
            }
            onPress={nextCard}
          >
            <Text style={styles.navText}>
              Next ➜
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.shuffleButton}
          onPress={shuffleCards}
        >
          <Text style={styles.shuffleText}>
            🔀 {isShuffled ? "Shuffle Again" : "Shuffle Cards"}
          </Text>
        </TouchableOpacity>

        {current === cards.length - 1 && (
          <TouchableOpacity
            style={styles.finishButton}
            onPress={restart}
          >
            <Text style={styles.finishText}>
              🎉 Finish & Create Another
            </Text>
          </TouchableOpacity>
        )}

        <Text style={styles.tip}>
          💡 Try answering the question yourself
          before revealing the answer.
        </Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.generateContent}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.bigEmoji}>🃏</Text>

      <Text style={styles.title}>
        AI Flashcards
      </Text>

      <Text style={styles.proBadge}>
        ⭐ STUDYAI PRO
      </Text>

      <Text style={styles.subtitle}>
        Turn any topic into smart study cards.
      </Text>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>
          📚 How it works
        </Text>

        <Text style={styles.infoText}>
          1. Enter a school topic{"\n\n"}
          2. Choose your difficulty and card count{"\n\n"}
          3. StudyAI creates your flashcards{"\n\n"}
          4. Use Smart Review to track difficult cards
        </Text>
      </View>

      <Text style={styles.sectionTitle}>
        🎯 Difficulty
      </Text>

      <View style={styles.optionRow}>
        {(["Easy", "Medium", "Hard"] as Difficulty[]).map(
          (level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.optionButton,
                difficulty === level &&
                  styles.selectedOption,
              ]}
              onPress={() =>
                setDifficulty(level)
              }
            >
              <Text
                style={[
                  styles.optionText,
                  difficulty === level &&
                    styles.selectedOptionText,
                ]}
              >
                {level === "Easy"
                  ? "🟢 Easy"
                  : level === "Medium"
                  ? "🟡 Medium"
                  : "🔴 Hard"}
              </Text>
            </TouchableOpacity>
          )
        )}
      </View>

      <Text style={styles.sectionTitle}>
        🃏 Number of Cards
      </Text>

      <View style={styles.optionRow}>
        {[10, 20, 30, 50].map((count) => (
          <TouchableOpacity
            key={count}
            style={[
              styles.countButton,
              cardCount === count &&
                styles.selectedOption,
            ]}
            onPress={() =>
              setCardCount(count)
            }
          >
            <Text
              style={[
                styles.optionText,
                cardCount === count &&
                  styles.selectedOptionText,
              ]}
            >
              {count}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={styles.input}
        placeholder="Enter a topic..."
        placeholderTextColor="#94A3B8"
        value={topic}
        onChangeText={setTopic}
        autoCapitalize="sentences"
      />

      <TouchableOpacity
        style={styles.generateButton}
        onPress={generateCards}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          ✨ Generate {cardCount} Flashcards
        </Text>
      </TouchableOpacity>

      <Text style={styles.example}>
        Example: Photosynthesis, Algebra, Biology,
        Chemistry, Physics
      </Text>

      <View style={styles.proFeaturesCard}>
        <Text style={styles.proFeaturesTitle}>
          ⭐ Pro Flashcards
        </Text>

        <Text style={styles.proFeature}>
          🎯 Multiple difficulty levels
        </Text>

        <Text style={styles.proFeature}>
          🃏 Up to 50 cards per topic
        </Text>

        <Text style={styles.proFeature}>
          🧠 Smart Review
        </Text>

        <Text style={styles.proFeature}>
          🔀 Shuffle cards
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
  },

  content: {
    padding: 20,
    paddingTop: 30,
    alignItems: "center",
    paddingBottom: 50,
  },

  generateContent: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 60,
  },

  center: {
    flex: 1,
    backgroundColor: "#0F172A",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },

  bigEmoji: {
    fontSize: 70,
    textAlign: "center",
    marginBottom: 10,
  },

  loadingEmoji: {
    fontSize: 60,
    marginBottom: 20,
  },

  title: {
    color: "#38BDF8",
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },

  proBadge: {
    color: "#FBBF24",
    fontSize: 13,
    fontWeight: "bold",
    backgroundColor: "#422006",
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 12,
  },

  subtitle: {
    color: "#CBD5E1",
    fontSize: 17,
    textAlign: "center",
    lineHeight: 25,
    marginBottom: 25,
  },

  loading: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 20,
    textAlign: "center",
  },

  loadingSubtext: {
    color: "#94A3B8",
    fontSize: 15,
    marginTop: 8,
    textAlign: "center",
    lineHeight: 22,
  },

  progress: {
    color: "#38BDF8",
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 5,
  },

  topicText: {
    color: "#94A3B8",
    fontSize: 14,
    marginTop: 6,
    marginBottom: 15,
    textAlign: "center",
  },

  infoCard: {
    backgroundColor: "#1E293B",
    borderRadius: 18,
    padding: 20,
    marginBottom: 25,
  },

  infoTitle: {
    color: "#38BDF8",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 12,
  },

  infoText: {
    color: "#E2E8F0",
    fontSize: 16,
    lineHeight: 24,
  },

  sectionTitle: {
    color: "#E2E8F0",
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 10,
    marginTop: 5,
  },

  optionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 20,
    gap: 8,
  },

  optionButton: {
    flex: 1,
    backgroundColor: "#1E293B",
    borderWidth: 1,
    borderColor: "#334155",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
  },

  countButton: {
    flex: 1,
    backgroundColor: "#1E293B",
    borderWidth: 1,
    borderColor: "#334155",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
  },

  selectedOption: {
    backgroundColor: "#172554",
    borderColor: "#38BDF8",
  },

  optionText: {
    color: "#CBD5E1",
    fontSize: 14,
    fontWeight: "bold",
  },

  selectedOptionText: {
    color: "#38BDF8",
  },

  input: {
    backgroundColor: "#1E293B",
    color: "white",
    borderRadius: 14,
    padding: 16,
    fontSize: 17,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#334155",
  },

  generateButton: {
    backgroundColor: "#2563EB",
    padding: 17,
    borderRadius: 14,
    alignItems: "center",
  },

  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 17,
  },

  example: {
    color: "#64748B",
    fontSize: 14,
    textAlign: "center",
    marginTop: 20,
    lineHeight: 21,
  },

  proFeaturesCard: {
    backgroundColor: "#172554",
    borderWidth: 1,
    borderColor: "#2563EB",
    borderRadius: 18,
    padding: 20,
    marginTop: 30,
  },

  proFeaturesTitle: {
    color: "#FBBF24",
    fontSize: 19,
    fontWeight: "bold",
    marginBottom: 14,
  },

  proFeature: {
    color: "#DBEAFE",
    fontSize: 15,
    marginBottom: 10,
  },

  card: {
    width: "100%",
    minHeight: 360,
    borderRadius: 24,
    padding: 30,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 20,
    borderWidth: 2,
  },

  questionCard: {
    backgroundColor: "#1E293B",
    borderColor: "#38BDF8",
  },

  answerCard: {
    backgroundColor: "#172554",
    borderColor: "#2563EB",
  },

  cardLabel: {
    color: "#38BDF8",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 25,
  },

  cardText: {
    color: "white",
    fontSize: 23,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 34,
  },

  tapText: {
    color: "#94A3B8",
    fontSize: 14,
    textAlign: "center",
    marginTop: 30,
  },

  statsRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
    gap: 8,
  },

  statBox: {
    flex: 1,
    backgroundColor: "#1E293B",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },

  statNumber: {
    color: "#38BDF8",
    fontSize: 20,
    fontWeight: "bold",
  },

  statLabel: {
    color: "#94A3B8",
    fontSize: 11,
    marginTop: 3,
    textAlign: "center",
  },

  reviewSection: {
    width: "100%",
    backgroundColor: "#1E293B",
    borderRadius: 18,
    padding: 18,
    marginBottom: 18,
  },

  reviewTitle: {
    color: "#FBBF24",
    fontSize: 19,
    fontWeight: "bold",
    textAlign: "center",
  },

  reviewSubtitle: {
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 5,
    marginBottom: 15,
  },

  reviewButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },

  reviewButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
  },

  practiceButton: {
    backgroundColor: "#451A03",
    borderColor: "#F59E0B",
  },

  gotItButton: {
    backgroundColor: "#052E16",
    borderColor: "#22C55E",
  },

  selectedButton: {
    borderWidth: 2,
  },

  reviewButtonText: {
    color: "white",
    fontSize: 13,
    fontWeight: "bold",
    textAlign: "center",
  },

  navigation: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },

  navButton: {
    flex: 1,
    backgroundColor: "#2563EB",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
  },

  navText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },

  disabledButton: {
    opacity: 0.4,
  },

  shuffleButton: {
    width: "100%",
    backgroundColor: "#1E293B",
    borderWidth: 1,
    borderColor: "#475569",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 15,
  },

  shuffleText: {
    color: "#E2E8F0",
    fontSize: 16,
    fontWeight: "bold",
  },

  finishButton: {
    width: "100%",
    backgroundColor: "#16A34A",
    padding: 17,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 18,
  },

  finishText: {
    color: "white",
    fontSize: 17,
    fontWeight: "bold",
  },

  tip: {
    color: "#64748B",
    textAlign: "center",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 25,
  },
});
