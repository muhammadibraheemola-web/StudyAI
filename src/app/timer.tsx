
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function TimerScreen() {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState<"Focus" | "Break">("Focus");

  useEffect(() => {
    if (!running) return;

    const interval = setInterval(() => {
      if (seconds === 0 && minutes === 0) {
        setRunning(false);
        Alert.alert(
          mode === "Focus" ? "Focus session complete! 🎉" : "Break finished! 📚",
          mode === "Focus"
            ? "Great work! Time for a short break."
            : "Ready to focus again?"
        );
        return;
      }

      if (seconds === 0) {
        setMinutes((previous) => previous - 1);
        setSeconds(59);
      } else {
        setSeconds((previous) => previous - 1);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [running, minutes, seconds, mode]);

  const chooseMode = (selectedMode: "Focus" | "Break") => {
    setRunning(false);
    setMode(selectedMode);

    if (selectedMode === "Focus") {
      setMinutes(25);
    } else {
      setMinutes(5);
    }

    setSeconds(0);
  };

  const resetTimer = () => {
    setRunning(false);
    setMinutes(mode === "Focus" ? 25 : 5);
    setSeconds(0);
  };

  const formatTime = (value: number) =>
    String(value).padStart(2, "0");

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#050B18" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>‹ Back</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Focus Timer ⏱️</Text>
        <Text style={styles.subtitle}>
          Stay focused. Make progress.
        </Text>
      </View>

      <View style={styles.modeRow}>
        <TouchableOpacity
          style={[styles.modeButton, mode === "Focus" && styles.activeMode]}
          onPress={() => chooseMode("Focus")}
        >
          <Text style={styles.modeText}>📚 Focus</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.modeButton, mode === "Break" && styles.activeMode]}
          onPress={() => chooseMode("Break")}
        >
          <Text style={styles.modeText}>☕ Break</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.timerCircle}>
        <Text style={styles.timer}>
          {formatTime(minutes)}:{formatTime(seconds)}
        </Text>
        <Text style={styles.timerLabel}>
          {mode === "Focus" ? "TIME TO STUDY" : "TAKE A BREAK"}
        </Text>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.startButton}
          onPress={() => setRunning(!running)}
        >
          <Text style={styles.startText}>
            {running ? "⏸ Pause" : "▶ Start"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.resetButton}
          onPress={resetTimer}
        >
          <Text style={styles.resetText}>↻ Reset</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.tip}>
        💡 Tip: Put distractions aside and give your learning your full attention.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050B18",
    padding: 22,
  },
  header: {
    marginTop: 25,
  },
  back: {
    color: "#34D399",
    fontSize: 17,
    marginBottom: 25,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 29,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#94A3B8",
    fontSize: 15,
    marginTop: 8,
  },
  modeRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 40,
  },
  modeButton: {
    flex: 1,
    padding: 16,
    borderRadius: 15,
    backgroundColor: "#172033",
    alignItems: "center",
  },
  activeMode: {
    backgroundColor: "#166534",
    borderWidth: 1,
    borderColor: "#4ADE80",
  },
  modeText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },
  timerCircle: {
    width: 260,
    height: 260,
    borderRadius: 130,
    borderWidth: 8,
    borderColor: "#34D399",
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 55,
    backgroundColor: "#0D1929",
  },
  timer: {
    color: "#FFFFFF",
    fontSize: 54,
    fontWeight: "bold",
  },
  timerLabel: {
    color: "#34D399",
    fontSize: 12,
    fontWeight: "bold",
    marginTop: 10,
    letterSpacing: 2,
  },
  controls: {
    flexDirection: "row",
    gap: 12,
    marginTop: 45,
  },
  startButton: {
    flex: 1,
    backgroundColor: "#10B981",
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
  },
  startText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },
  resetButton: {
    flex: 1,
    backgroundColor: "#1E293B",
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
  },
  resetText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },
  tip: {
    color: "#94A3B8",
    textAlign: "center",
    lineHeight: 23,
    marginTop: 35,
    fontSize: 14,
  },
});
