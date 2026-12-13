import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import ChatBubble from "../components/ChatBubble";
import Header from "../components/Header";
import MessageInput from "../components/MessageInput";
import TypingBubble from "../components/TypingBubble";
import { askGroq } from "../services/groq";
import { isProUser } from "../services/pro";
import { supabase } from "../services/supabase";

type Message = {
  text: string;
  sender: "user" | "ai";
};

const DEFAULT_MESSAGE: Message = {
  text: "Hello! I'm StudyAI. 👋\n\nAsk me anything about your studies!",
  sender: "ai",
};

const FREE_DAILY_LIMIT = 10;

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export default function AI() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [typing, setTyping] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const [pro, setPro] = useState(false);
  const [questionsToday, setQuestionsToday] = useState(0);

  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    loadAI();
  }, []);

  useEffect(() => {
    if (!loaded) return;

    saveMessages();

    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({
        animated: true,
      });
    }, 100);
  }, [messages, typing, loaded]);

  async function getUserStorageId() {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      return user?.id ?? "guest";
    } catch {
      return "guest";
    }
  }

  async function loadAI() {
    try {
      const userId = await getUserStorageId();

      const chatKey = `studyai_chat_${userId}`;

      const saved = await AsyncStorage.getItem(chatKey);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        } else {
          setMessages([DEFAULT_MESSAGE]);
        }
      } else {
        setMessages([DEFAULT_MESSAGE]);
      }

      const proStatus = await isProUser();
      setPro(proStatus);

      if (!proStatus) {
        const usageKey = `studyai_ai_usage_${userId}`;

        const savedUsage = await AsyncStorage.getItem(usageKey);

        if (savedUsage) {
          const usage = JSON.parse(savedUsage);

          if (usage.date === getTodayKey()) {
            setQuestionsToday(usage.count || 0);
          } else {
            await AsyncStorage.removeItem(usageKey);
            setQuestionsToday(0);
          }
        }
      }
    } catch (error) {
      console.log("AI loading error:", error);
      setMessages([DEFAULT_MESSAGE]);
    } finally {
      setLoaded(true);
    }
  }

  async function saveMessages() {
    try {
      const userId = await getUserStorageId();

      const chatKey = `studyai_chat_${userId}`;

      await AsyncStorage.setItem(
        chatKey,
        JSON.stringify(messages)
      );
    } catch (error) {
      console.log("Chat saving error:", error);
    }
  }

  async function getUsage() {
    try {
      const userId = await getUserStorageId();

      const usageKey = `studyai_ai_usage_${userId}`;

      const savedUsage = await AsyncStorage.getItem(usageKey);

      if (!savedUsage) {
        return 0;
      }

      const usage = JSON.parse(savedUsage);

      if (usage.date !== getTodayKey()) {
        await AsyncStorage.removeItem(usageKey);
        return 0;
      }

      return usage.count || 0;
    } catch (error) {
      console.log("AI usage loading error:", error);
      return 0;
    }
  }

  async function addUsage() {
    try {
      const userId = await getUserStorageId();

      const usageKey = `studyai_ai_usage_${userId}`;

      const currentCount = await getUsage();

      const newCount = currentCount + 1;

      await AsyncStorage.setItem(
        usageKey,
        JSON.stringify({
          date: getTodayKey(),
          count: newCount,
        })
      );

      setQuestionsToday(newCount);
    } catch (error) {
      console.log("AI usage saving error:", error);
    }
  }

  async function doClearChat() {
    try {
      const userId = await getUserStorageId();

      const chatKey = `studyai_chat_${userId}`;

      await AsyncStorage.removeItem(chatKey);

      setMessages([DEFAULT_MESSAGE]);
    } catch (error) {
      console.log("Clear chat error:", error);

      setMessages([DEFAULT_MESSAGE]);
    }
  }

  function clearChat() {
    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        "Are you sure you want to clear the chat history?"
      );

      if (confirmed) {
        doClearChat();
      }

      return;
    }

    Alert.alert(
      "Clear Chat",
      "Are you sure you want to delete all chat history?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Clear",
          style: "destructive",
          onPress: doClearChat,
        },
      ]
    );
  }

  async function handleSend() {
    const currentQuestion = question.trim();

    if (!currentQuestion || typing) {
      return;
    }

    // Check the Free daily limit.
    if (!pro) {
      const currentUsage = await getUsage();

      if (currentUsage >= FREE_DAILY_LIMIT) {
        Alert.alert(
          "Daily AI Limit Reached",
          "You've used all 10 free AI questions for today. Your limit will reset tomorrow.",
          [
            {
              text: "OK",
            },
          ]
        );

        return;
      }

      setQuestionsToday(currentUsage);
    }

    const userMessage: Message = {
      text: currentQuestion,
      sender: "user",
    };

    setMessages((previous) => [
      ...previous,
      userMessage,
    ]);

    setQuestion("");
    setTyping(true);

    try {
      const reply = await askGroq(currentQuestion);

      const aiMessage: Message = {
        text:
          reply ||
          "Sorry, I couldn't generate a response.",
        sender: "ai",
      };

      setMessages((previous) => [
        ...previous,
        aiMessage,
      ]);

      // Only count successful AI responses.
      if (!pro) {
        await addUsage();
      }
    } catch (error) {
      console.log("AI error:", error);

      setMessages((previous) => [
        ...previous,
        {
          text:
            "Sorry, I couldn't connect to StudyAI right now. Please try again.",
          sender: "ai",
        },
      ]);
    } finally {
      setTyping(false);
    }
  }

  const remaining = Math.max(
    FREE_DAILY_LIMIT - questionsToday,
    0
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header onClear={clearChat} />

      {!pro && (
        <View style={styles.limitBar}>
          <Text style={styles.limitText}>
            ⭐ Free AI: {remaining} question
            {remaining === 1 ? "" : "s"} remaining today
          </Text>
        </View>
      )}

      {pro && (
        <View style={styles.proBar}>
          <Text style={styles.proText}>
            ⭐ StudyAI Pro • Unlimited AI
          </Text>
        </View>
      )}

      <ScrollView
        ref={scrollViewRef}
        style={styles.chat}
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {messages.map((message, index) => (
          <ChatBubble
            key={`${index}-${message.sender}`}
            message={message.text}
            sender={message.sender}
          />
        ))}

        {typing && <TypingBubble />}
      </ScrollView>

      <View style={styles.inputArea}>
        <MessageInput
          value={question}
          onChangeText={setQuestion}
          onSend={handleSend}
        />

        <Text style={styles.disclaimer}>
          🤖 StudyAI can make mistakes. Check important information.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
  },

  limitBar: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    backgroundColor: "#172554",
    borderBottomWidth: 1,
    borderBottomColor: "#1E3A8A",
  },

  limitText: {
    color: "#BFDBFE",
    fontSize: 12,
    textAlign: "center",
    fontWeight: "600",
  },

  proBar: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    backgroundColor: "#422006",
    borderBottomWidth: 1,
    borderBottomColor: "#854D0E",
  },

  proText: {
    color: "#FDE68A",
    fontSize: 12,
    textAlign: "center",
    fontWeight: "700",
  },

  chat: {
    flex: 1,
  },

  chatContent: {
    padding: 15,
    paddingBottom: 20,
  },

  inputArea: {
    backgroundColor: "#0F172A",
    paddingTop: 5,
  },

  disclaimer: {
    color: "#64748B",
    fontSize: 11,
    textAlign: "center",
    paddingHorizontal: 15,
    paddingBottom: 6,
  },
});