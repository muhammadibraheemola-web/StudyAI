
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

type StudyTask = {
  id: string;
  title: string;
  subject: string;
  dueDate: string;
  completed: boolean;
};

const STORAGE_KEY = "studyai_study_tasks";

export default function PlannerScreen() {
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadTasks = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          setTasks(JSON.parse(saved));
        }
      } catch {
        Alert.alert("Error", "Could not load your study tasks.");
      } finally {
        setLoaded(true);
      }
    };

    loadTasks();
  }, []);

  useEffect(() => {
    if (!loaded) return;

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)).catch(() => {
      Alert.alert("Error", "Could not save your study tasks.");
    });
  }, [tasks, loaded]);

  const addTask = () => {
    if (!title.trim() || !subject.trim()) {
      Alert.alert("Missing information", "Enter a task and its subject.");
      return;
    }

    const newTask: StudyTask = {
      id: Date.now().toString(),
      title: title.trim(),
      subject: subject.trim(),
      dueDate: dueDate.trim() || "No deadline",
      completed: false,
    };

    setTasks((previous) => [newTask, ...previous]);
    setTitle("");
    setSubject("");
    setDueDate("");
  };

  const toggleTask = (id: string) => {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  const deleteTask = (id: string) => {
    Alert.alert("Delete task?", "This task will be removed from your planner.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () =>
          setTasks((previous) => previous.filter((task) => task.id !== id)),
      },
    ]);
  };

  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.eyebrow}>STUDYAI ORGANIZER 📚</Text>
        <Text style={styles.heading}>Study Planner</Text>
        <Text style={styles.subtitle}>
          Plan your learning, stay organized and reach your goals.
        </Text>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{tasks.length}</Text>
            <Text style={styles.statLabel}>Total Tasks</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{pendingCount}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{completedCount}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>➕ Add a Study Task</Text>

          <Text style={styles.label}>Task name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Read Biology chapter 3"
            placeholderTextColor="#8492A6"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Subject</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Biology"
            placeholderTextColor="#8492A6"
            value={subject}
            onChangeText={setSubject}
          />

          <Text style={styles.label}>Due date (optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 20/12/2026"
            placeholderTextColor="#8492A6"
            value={dueDate}
            onChangeText={setDueDate}
          />

          <TouchableOpacity style={styles.addButton} onPress={addTask}>
            <Text style={styles.addButtonText}>+ Add Task</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tasksHeader}>
          <Text style={styles.sectionTitle}>My Study Tasks</Text>
          <Text style={styles.taskCount}>{tasks.length} tasks</Text>
        </View>

        {!loaded ? (
          <Text style={styles.emptyText}>Loading your tasks...</Text>
        ) : tasks.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>📅</Text>
            <Text style={styles.emptyTitle}>No tasks yet</Text>
            <Text style={styles.emptyText}>
              Add your first study task above!
            </Text>
          </View>
        ) : (
          tasks.map((task) => (
            <View
              key={task.id}
              style={[
                styles.taskCard,
                task.completed && styles.completedCard,
              ]}
            >
              <TouchableOpacity
                style={styles.taskMain}
                onPress={() => toggleTask(task.id)}
              >
                <Text style={styles.check}>
                  {task.completed ? "✅" : "⬜"}
                </Text>

                <View style={styles.taskInfo}>
                  <Text
                    style={[
                      styles.taskTitle,
                      task.completed && styles.completedText,
                    ]}
                  >
                    {task.title}
                  </Text>

                  <Text style={styles.taskSubject}>{task.subject}</Text>
                  <Text style={styles.taskDate}>📅 {task.dueDate}</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => deleteTask(task.id)}
              >
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        <Text style={styles.footer}>
          Study smarter • Learn faster • Grow 🚀
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050B18",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  backButton: {
    alignSelf: "flex-start",
    backgroundColor: "#142238",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 25,
  },
  backText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  eyebrow: {
    color: "#D9B45B",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
  },
  heading: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "900",
    marginTop: 8,
  },
  subtitle: {
    color: "#9BAAC0",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 25,
  },
  statsContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 25,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#12243A",
    padding: 15,
    borderRadius: 16,
    alignItems: "center",
  },
  statNumber: {
    color: "#F2C76B",
    fontSize: 25,
    fontWeight: "900",
  },
  statLabel: {
    color: "#AAB7C9",
    fontSize: 11,
    marginTop: 5,
  },
  formCard: {
    backgroundColor: "#102238",
    padding: 18,
    borderRadius: 20,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: "#25415A",
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
  },
  label: {
    color: "#D5DFEB",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 17,
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#071426",
    borderWidth: 1,
    borderColor: "#29415B",
    borderRadius: 12,
    padding: 14,
    color: "#FFFFFF",
    fontSize: 14,
  },
  addButton: {
    backgroundColor: "#176B4B",
    padding: 16,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 22,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 15,
  },
  tasksHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  taskCount: {
    color: "#D9B45B",
    fontWeight: "700",
  },
  taskCard: {
    backgroundColor: "#12243A",
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#263C55",
  },
  completedCard: {
    opacity: 0.7,
    borderColor: "#176B4B",
  },
  taskMain: {
    flexDirection: "row",
    alignItems: "center",
  },
  check: {
    fontSize: 22,
    marginRight: 12,
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  completedText: {
    textDecorationLine: "line-through",
    color: "#8DA19A",
  },
  taskSubject: {
    color: "#D9B45B",
    fontSize: 12,
    marginTop: 5,
  },
  taskDate: {
    color: "#9BAAC0",
    fontSize: 12,
    marginTop: 5,
  },
  deleteButton: {
    alignSelf: "flex-end",
    marginTop: 12,
    paddingVertical: 7,
    paddingHorizontal: 12,
    backgroundColor: "#47232B",
    borderRadius: 8,
  },
  deleteText: {
    color: "#FF9A9A",
    fontSize: 12,
    fontWeight: "700",
  },
  emptyCard: {
    backgroundColor: "#12243A",
    borderRadius: 18,
    padding: 30,
    alignItems: "center",
  },
  emptyEmoji: {
    fontSize: 38,
    marginBottom: 10,
  },
  emptyTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
  },
  emptyText: {
    color: "#9BAAC0",
    fontSize: 13,
    marginTop: 8,
    textAlign: "center",
  },
  footer: {
    color: "#8291A6",
    textAlign: "center",
    marginTop: 35,
    fontSize: 12,
  },
});
