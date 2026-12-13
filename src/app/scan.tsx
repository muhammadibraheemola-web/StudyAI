import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { askHomework } from "../services/groq";
import { isProUser } from "../services/pro";
import { addProgress } from "../services/progress";
import { supabase } from "../services/supabase";

const FREE_DAILY_LIMIT = 3;

type UsageData = {
  date: string;
  count: number;
};

export default function ScanScreen() {
  const [image, setImage] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [counted, setCounted] = useState(false);

  const [isPro, setIsPro] = useState(false);
  const [scanCount, setScanCount] = useState(0);
  const [loadingLimit, setLoadingLimit] = useState(true);

  // =====================================
  // Get current user's storage key
  // =====================================

  async function getUsageKey() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const userId = user?.id ?? "guest";

    return `studyai_homework_usage_${userId}`;
  }

  // =====================================
  // Get today's date
  // =====================================

  function getToday() {
    return new Date().toISOString().split("T")[0];
  }

  // =====================================
  // Load Homework Scanner usage
  // =====================================

  async function loadUsage() {
    try {
      setLoadingLimit(true);

      const proStatus = await isProUser();

      setIsPro(proStatus);

      if (proStatus) {
        setScanCount(0);
        return;
      }

      const key = await getUsageKey();

      const saved = await AsyncStorage.getItem(key);

      if (!saved) {
        setScanCount(0);
        return;
      }

      const usage: UsageData = JSON.parse(saved);

      // New day → reset
      if (usage.date !== getToday()) {
        await AsyncStorage.setItem(
          key,
          JSON.stringify({
            date: getToday(),
            count: 0,
          })
        );

        setScanCount(0);
        return;
      }

      setScanCount(usage.count);
    } catch (error) {
      console.log(
        "Could not load homework usage:",
        error
      );

      setScanCount(0);
    } finally {
      setLoadingLimit(false);
    }
  }

  // =====================================
  // Load whenever screen opens
  // =====================================

  useFocusEffect(
    useCallback(() => {
      loadUsage();
    }, [])
  );

  // =====================================
  // Record successful scan
  // =====================================

  async function recordScan() {
    try {
      // Pro users don't need usage tracking
      if (isPro) {
        return;
      }

      const key = await getUsageKey();

      const newCount = scanCount + 1;

      const usage: UsageData = {
        date: getToday(),
        count: newCount,
      };

      await AsyncStorage.setItem(
        key,
        JSON.stringify(usage)
      );

      setScanCount(newCount);

      console.log(
        "✅ Homework scan usage saved:",
        newCount
      );
    } catch (error) {
      console.log(
        "Could not save homework usage:",
        error
      );
    }
  }

  // =====================================
  // Pick Image
  // =====================================

  async function pickImage() {
    try {
      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          quality: 0.9,
        });

      if (
        !result.canceled &&
        result.assets?.length > 0
      ) {
        setImage(result.assets[0].uri);
        setAnswer("");
        setCounted(false);
      }
    } catch (error) {
      console.log("Image picker error:", error);

      Alert.alert(
        "Error",
        "Could not choose the homework image."
      );
    }
  }

  // =====================================
  // Solve Homework
  // =====================================

  async function solveHomework() {
    if (!image) {
      Alert.alert(
        "Choose Homework",
        "Please choose a homework image first."
      );
      return;
    }

    // =====================================
    // Check Free Limit
    // =====================================

    if (!isPro && scanCount >= FREE_DAILY_LIMIT) {
      Alert.alert(
        "Daily Limit Reached",
        "Free users can scan up to 3 homework images per day. Upgrade to StudyAI Pro for unlimited homework scans."
      );

      return;
    }

    setLoading(true);
    setAnswer("");

    try {
      // =====================================
      // Ask AI
      // =====================================

      const response = await askHomework(image);

      if (!response || response.trim() === "") {
        throw new Error(
          "No answer received from Homework Scanner."
        );
      }

      // =====================================
      // AI succeeded
      // =====================================

      setAnswer(response);

      // =====================================
      // Count successful scan
      // =====================================

      if (!counted) {
        try {
          await recordScan();

          await addProgress("homework");

          setCounted(true);

          console.log(
            "✅ Homework activity saved."
          );
        } catch (error) {
          console.log(
            "Could not save homework progress:",
            error
          );
        }
      }
    } catch (error) {
      console.log(
        "Homework error:",
        error
      );

      // IMPORTANT:
      // Failed scans are NOT counted.

      Alert.alert(
        "Homework Error",
        "StudyAI could not analyze this homework. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // =====================================
  // Clear Homework
  // =====================================

  function clearHomework() {
    setImage(null);
    setAnswer("");
    setCounted(false);
  }

  // =====================================
  // Remaining scans
  // =====================================

  const remainingScans = Math.max(
    FREE_DAILY_LIMIT - scanCount,
    0
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>
        📷 Homework Scanner
      </Text>

      <Text style={styles.subtitle}>
        Take a photo or choose a homework image and let
        StudyAI help you understand it.
      </Text>

      {/* =====================================
          Pro / Free Usage Banner
      ===================================== */}

      {!loadingLimit && (
        <View
          style={[
            styles.limitCard,
            isPro && styles.proLimitCard,
          ]}
        >
          {isPro ? (
            <>
              <Text style={styles.limitTitle}>
                ⭐ StudyAI Pro
              </Text>

              <Text style={styles.limitText}>
                Unlimited homework scans
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.limitTitle}>
                📷 Free Homework Scans
              </Text>

              <Text style={styles.limitText}>
                {remainingScans} of {FREE_DAILY_LIMIT}{" "}
                scans remaining today
              </Text>
            </>
          )}
        </View>
      )}

      {/* =====================================
          Choose Image
      ===================================== */}

      {!image ? (
        <TouchableOpacity
          style={styles.chooseButton}
          onPress={pickImage}
          activeOpacity={0.85}
        >
          <Text style={styles.chooseButtonText}>
            📷 Choose Homework Photo
          </Text>
        </TouchableOpacity>
      ) : (
        <>
          <View style={styles.imageCard}>
            <Image
              source={{ uri: image }}
              style={styles.image}
              resizeMode="contain"
            />
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.changeButton}
              onPress={pickImage}
              activeOpacity={0.8}
            >
              <Text style={styles.changeText}>
                🔄 Change
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.clearButton}
              onPress={clearHomework}
              activeOpacity={0.8}
            >
              <Text style={styles.clearText}>
                ✕ Clear
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.solveButton,
              loading && styles.disabledButton,
            ]}
            onPress={solveHomework}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator
                  color="#FFFFFF"
                  size="small"
                />

                <Text style={styles.solveText}>
                  StudyAI is analyzing...
                </Text>
              </View>
            ) : (
              <Text style={styles.solveText}>
                🤖 Help Me Solve This
              </Text>
            )}
          </TouchableOpacity>
        </>
      )}

      {/* =====================================
          Answer
      ===================================== */}

      {answer ? (
        <View style={styles.answerCard}>
          <Text style={styles.answerTitle}>
            💡 StudyAI Explanation
          </Text>

          <Text style={styles.answerText}>
            {answer}
          </Text>

          {counted && (
            <View style={styles.savedBadge}>
              <Text style={styles.savedText}>
                ⭐ Homework activity saved to Progress
              </Text>
            </View>
          )}
        </View>
      ) : !image ? (
        <View style={styles.readyCard}>
          <Text style={styles.readyEmoji}>
            📚
          </Text>

          <Text style={styles.readyTitle}>
            Ready to Study?
          </Text>

          <Text style={styles.readyText}>
            Choose a clear photo of your homework to
            get help from StudyAI.
          </Text>
        </View>
      ) : null}

      {/* =====================================
          Tip
      ===================================== */}

      <View style={styles.tipCard}>
        <Text style={styles.tipTitle}>
          💡 Study Tip
        </Text>

        <Text style={styles.tipText}>
          Choose a clear photo where the entire
          question is visible. StudyAI will explain
          the problem step-by-step.
        </Text>
      </View>
    </ScrollView>
  );
}

// =====================================
// Styles
// =====================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#07152E",
  },

  content: {
    padding: 20,
    paddingBottom: 50,
  },

  title: {
    color: "#38BDF8",
    fontSize: 30,
    fontWeight: "900",
    marginTop: 20,
    marginBottom: 8,
  },

  subtitle: {
    color: "#CBD5E1",
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 18,
  },

  // =====================================
  // Usage Card
  // =====================================

  limitCard: {
    backgroundColor: "#172554",
    borderRadius: 16,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#2563EB",
  },

  proLimitCard: {
    backgroundColor: "#1E1B4B",
    borderColor: "#8B5CF6",
  },

  limitTitle: {
    color: "#38BDF8",
    fontSize: 16,
    fontWeight: "900",
    marginBottom: 5,
  },

  limitText: {
    color: "#CBD5E1",
    fontSize: 14,
    fontWeight: "600",
  },

  chooseButton: {
    backgroundColor: "#2563EB",
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
  },

  chooseButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },

  imageCard: {
    backgroundColor: "#10254A",
    borderRadius: 20,
    padding: 10,
    borderWidth: 1,
    borderColor: "#1E3A66",
    minHeight: 350,
    justifyContent: "center",
  },

  image: {
    width: "100%",
    height: 350,
    borderRadius: 14,
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },

  changeButton: {
    width: "48%",
    backgroundColor: "#173B70",
    padding: 15,
    borderRadius: 13,
    alignItems: "center",
  },

  changeText: {
    color: "#38BDF8",
    fontSize: 15,
    fontWeight: "800",
  },

  clearButton: {
    width: "48%",
    backgroundColor: "#3B1D2A",
    padding: 15,
    borderRadius: 13,
    alignItems: "center",
  },

  clearText: {
    color: "#FCA5A5",
    fontSize: 15,
    fontWeight: "800",
  },

  solveButton: {
    backgroundColor: "#2563EB",
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    marginTop: 15,
  },

  disabledButton: {
    opacity: 0.6,
  },

  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  solveText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },

  answerCard: {
    backgroundColor: "#172554",
    borderRadius: 20,
    padding: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#2563EB",
  },

  answerTitle: {
    color: "#38BDF8",
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 12,
  },

  answerText: {
    color: "#E2E8F0",
    fontSize: 16,
    lineHeight: 25,
  },

  savedBadge: {
    backgroundColor: "#123B2A",
    borderRadius: 12,
    padding: 12,
    marginTop: 18,
    borderWidth: 1,
    borderColor: "#16A34A",
  },

  savedText: {
    color: "#86EFAC",
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },

  readyCard: {
    backgroundColor: "#172554",
    borderRadius: 20,
    padding: 30,
    alignItems: "center",
    marginTop: 30,
  },

  readyEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },

  readyTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 8,
  },

  readyText: {
    color: "#CBD5E1",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },

  tipCard: {
    backgroundColor: "#10254A",
    borderRadius: 18,
    padding: 18,
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#1E3A66",
  },

  tipTitle: {
    color: "#38BDF8",
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 7,
  },

  tipText: {
    color: "#94A3B8",
    fontSize: 14,
    lineHeight: 21,
  },
});