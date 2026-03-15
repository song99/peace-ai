import { Ionicons } from "@expo/vector-icons";
import { Audio } from "expo-av";
import { useRouter } from "expo-router";
import { DeviceMotion } from "expo-sensors";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// 🌟 อิมพอร์ต Store เพื่อรับข้อมูลโดยไม่ทำให้ URL พัง
import { SanctuaryStore } from "../store";

const { width, height } = Dimensions.get("window");

export default function Sanctuary() {
  const router = useRouter();

  // 🎯 รับข้อมูลจาก Store
  const templeName = SanctuaryStore.templeName;
  const prayText = SanctuaryStore.prayText;
  const imageUri = SanctuaryStore.imageUri;
  const soundUri = SanctuaryStore.soundUri;

  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [echo, setEcho] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);

  const tiltX = useRef(new Animated.Value(0)).current;
  const tiltY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const setupAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: true,
          shouldDuckAndroid: true,
          interruptionModeAndroid: 1,
          playThroughEarpieceAndroid: false,
          staysActiveInBackground: false,
        });
      } catch (e) {
        console.log(e);
      }
    };
    setupAudio();

    DeviceMotion.setUpdateInterval(16);
    const subscription = DeviceMotion.addListener(({ rotation }) => {
      if (rotation) {
        const SENSITIVITY = 80;
        Animated.spring(tiltX, {
          toValue: rotation.gamma * SENSITIVITY,
          useNativeDriver: true,
          friction: 8,
        }).start();
        Animated.spring(tiltY, {
          toValue: (rotation.beta - 1) * SENSITIVITY,
          useNativeDriver: true,
          friction: 8,
        }).start();
      }
    });

    if (soundUri) {
      handleLoadSound(soundUri);
    }

    return () => {
      subscription.remove();
      if (sound) sound.unloadAsync();
      if (echo) echo.unloadAsync();
    };
  }, []);

  async function handleLoadSound(base64Data: string) {
    try {
      setIsBuffering(true);
      if (sound) await sound.unloadAsync();
      if (echo) await echo.unloadAsync();

      const { sound: mainSound } = await Audio.Sound.createAsync(
        { uri: `data:audio/mp3;base64,${base64Data}` },
        { shouldPlay: false, volume: 1.0 },
      );

      const { sound: echoSound } = await Audio.Sound.createAsync(
        { uri: `data:audio/mp3;base64,${base64Data}` },
        { shouldPlay: false, volume: 0.1 },
      );

      mainSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded) {
          setIsPlaying(status.isPlaying);
          if (status.didJustFinish) {
            setIsPlaying(false);
            mainSound.setPositionAsync(0);
            echoSound.setPositionAsync(0);
          }
        }
      });

      setSound(mainSound);
      setEcho(echoSound);
      setIsBuffering(false);

      await mainSound.playAsync();
      setTimeout(async () => {
        await echoSound.playAsync();
      }, 200);
    } catch (e) {
      console.log("Load Error:", e);
      setIsBuffering(false);
    }
  }

  const togglePlayback = async () => {
    try {
      if (!sound || !echo) {
        if (soundUri) await handleLoadSound(soundUri);
        return;
      }

      const status = await sound.getStatusAsync();
      if (status.isLoaded) {
        if (isPlaying) {
          await sound.pauseAsync();
          await echo.pauseAsync();
          setIsPlaying(false);
        } else {
          await sound.playAsync();
          setTimeout(async () => {
            await echo.playAsync();
          }, 200);
          setIsPlaying(true);
        }
      }
    } catch (e) {
      console.log("Toggle Error:", e);
    }
  };

  const handleExit = () => {
    if (sound) sound.unloadAsync();
    if (echo) echo.unloadAsync();
    router.back();
  };

  return (
    <View style={styles.container}>
      {imageUri ? (
        <Animated.Image
          source={{ uri: `data:image/jpeg;base64,${imageUri}` }}
          style={[
            styles.backgroundImage,
            {
              transform: [
                { translateX: tiltX },
                { translateY: tiltY },
                { scale: 1.5 },
              ],
            },
          ]}
        />
      ) : (
        <View style={[styles.backgroundImage, { backgroundColor: "#111" }]} />
      )}

      <View style={styles.darkOverlay} />

      <View style={styles.contentContainer}>
        {/* 📜 ส่วนแสดงชื่อวัดและบทสวดแบบ Scrollable */}
        <View style={styles.textWrapper}>
          <Ionicons
            name="sparkles"
            size={24}
            color="#f1c40f"
            style={{ alignSelf: "center", marginBottom: 10 }}
          />

          <Text style={styles.templeTitle}>
            {templeName || "Temple of Peace"}
          </Text>

          {/* 🌟 ScrollView ครอบบทสวดที่นี่ */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={true}
          >
            <Text style={styles.prayText}>
              {prayText || "May peace be upon you."}
            </Text>
          </ScrollView>
        </View>

        <View style={styles.controls}>
          <TouchableOpacity
            style={[
              styles.controlButton,
              { backgroundColor: isPlaying ? "#e74c3c" : "#6c5ce7" },
            ]}
            onPress={togglePlayback}
            disabled={isBuffering}
          >
            {isBuffering ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Ionicons
                name={isPlaying ? "pause" : "play"}
                size={40}
                color="#fff"
                style={{ marginLeft: isPlaying ? 0 : 4 }}
              />
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.exitButton} onPress={handleExit}>
            <Text style={styles.exitText}>Leaving the temple.</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  backgroundImage: {
    position: "absolute",
    width: width,
    height: height,
    resizeMode: "cover",
  },
  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.15)", // 🌟 ลดความมืดลงหน่อยเพื่อให้เห็นภาพ AI ชัดขึ้น
    zIndex: 5,
  },
  contentContainer: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 80, // 🌟 ปรับระยะด้านบน
    paddingBottom: 60, // 🌟 ปรับระยะด้านล่าง
    zIndex: 10,
  },
  textWrapper: {
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    borderRadius: 25,
    width: width * 0.88,
    borderWidth: 1,
    borderColor: "rgba(241, 196, 15, 0.4)",
    maxHeight: height * 0.55, // 🌟 จำกัดความสูงไม่ให้ล้นจอ
  },
  scrollView: {
    marginTop: 5,
    marginBottom: 10,
  },
  scrollContent: {
    paddingBottom: 20, // เผื่อระยะล่างใน scroll
  },
  templeTitle: {
    color: "#f39c12",
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 12,
    textShadowColor: "rgba(0,0,0,0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 5,
  },
  prayText: {
    color: "#f1c40f",
    fontSize: 19,
    textAlign: "center",
    lineHeight: 34,
    fontWeight: "600",
  },
  controls: { alignItems: "center", gap: 20 },
  controlButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    elevation: 12,
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },
  exitButton: {
    paddingHorizontal: 35,
    paddingVertical: 15,
    borderRadius: 30,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  exitText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
});
