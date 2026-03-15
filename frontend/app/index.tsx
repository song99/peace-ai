import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SanctuaryStore } from "../store";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

// 🛑 เปลี่ยนเป็น URL ของ Cloud Run ที่คุณ Deploy สำเร็จแล้ว
const BACKEND_URL = "https://peaceai-backend-888058627991.us-central1.run.app";

export default function Index() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleEnterSanctuary = async () => {
    if (!message.trim()) {
      Alert.alert("เตือน", "What wishes can you ask for at the temple?");
      return;
    }

    setLoading(true);
    Keyboard.dismiss();

    try {
      const response = await fetch(`${BACKEND_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, session_id: "user_hackathon" }),
      });

      const data = await response.json();

      if (response.ok) {
        // ส่งผลลัพธ์ที่ Agent ประมวลผลได้ไปยังหน้า Sanctuary

        SanctuaryStore.templeName = data.temple_name;
        SanctuaryStore.prayText = data.pray_text;
        SanctuaryStore.imageUri = data.image_base64;
        SanctuaryStore.soundUri = data.sound;

        router.push("/sanctuary");
      } else {
        throw new Error(data.pray_text || "Backend Error");
      }
    } catch (error) {
      console.log(error);
      Alert.alert(
        "ขออภัย",
        "It is currently not possible to connect to the temple.",
      );
    } finally {
      setLoading(false);
      setMessage("");
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.flex}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.inner}>
            <Text style={styles.title}>Peace AI</Text>
            <Text style={styles.subtitle}>
              What wishes can you ask for at the temple?
            </Text>

            <TextInput
              style={styles.input}
              placeholder="What wish will you make today...?"
              placeholderTextColor="#777"
              value={message}
              onChangeText={setMessage}
              multiline
              blurOnSubmit={true}
            />

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleEnterSanctuary}
              disabled={loading}
            >
              {loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator color="#fff" />
                  <Text style={styles.loadingText}>
                    The temple is being prepared...
                  </Text>
                </View>
              ) : (
                <Text style={styles.buttonText}>Entering</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: "#121212",
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
  inner: {
    padding: 30,
    width: "100%",
  },
  title: {
    fontSize: 42,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 10,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 16,
    color: "#bbb",
    textAlign: "center",
    marginBottom: 40,
  },
  input: {
    backgroundColor: "#1e1e1e",
    color: "#fff",
    borderRadius: 15,
    padding: 20,
    height: 150,
    textAlignVertical: "top",
    marginBottom: 25,
    fontSize: 18,
    borderWidth: 1,
    borderColor: "#333",
  },
  button: {
    backgroundColor: "#6c5ce7",
    padding: 20,
    borderRadius: 30,
    alignItems: "center",
    shadowColor: "#6c5ce7",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  buttonDisabled: {
    backgroundColor: "#444",
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  loadingText: {
    color: "#fff",
    fontSize: 16,
    marginLeft: 10,
  },
});
