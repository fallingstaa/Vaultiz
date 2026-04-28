import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Modal,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

const HIGHLIGHTS = [
  "Track courses, tasks, schedules, and events in one place",
  "Keep your student card synced between Home and Settings",
  "Plan fast with weekly schedules and calendar markers",
];

export default function WelcomeScreen() {
  const router = useRouter();
  const [showIntroPopup, setShowIntroPopup] = useState(true);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.gradientBlobPink} />
        <View style={styles.gradientBlobBlue} />

        <View style={styles.heroCard}>
          <Text style={styles.eyebrow}>Vaultizz Y2K</Text>
          <Text style={styles.title}>Welcome to the Study Universe</Text>
          <Text style={styles.subtitle}>
            Start with a short animated guide, then choose sign in, sign up, or
            forgot password.
          </Text>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>App Highlights</Text>
          {HIGHLIGHTS.map((item) => (
            <View key={item} style={styles.bulletRow}>
              <Ionicons name="sparkles" size={18} color="#d642ff" />
              <Text style={styles.bulletText}>{item}</Text>
            </View>
          ))}
        </View>

        <Pressable
          style={styles.primaryButton}
          onPress={() => {
            setShowIntroPopup(false);
            router.replace("/(auth)/quick-guide");
          }}
        >
          <Text style={styles.primaryButtonText}>Start Animated Guide</Text>
        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          onPress={() => {
            setShowIntroPopup(false);
            router.replace("/(auth)/auth-portal");
          }}
        >
          <Text style={styles.secondaryButtonText}>Skip to Auth Options</Text>
        </Pressable>
      </ScrollView>

      <Modal visible={showIntroPopup} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Welcome to Vaultizz</Text>
            <Text style={styles.modalBody}>
              Organize classes, tasks, events, and your student card in one app.
              A 10-second guide is next.
            </Text>

            <Pressable
              style={styles.modalButton}
              onPress={() => {
                setShowIntroPopup(false);
                router.replace("/(auth)/quick-guide");
              }}
            >
              <Text style={styles.modalButtonText}>Continue</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fdf7ff",
  },
  content: {
    padding: 24,
    gap: 18,
    overflow: "hidden",
  },
  gradientBlobPink: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 999,
    backgroundColor: "#ffd2f4",
    top: -40,
    right: -50,
    opacity: 0.75,
  },
  gradientBlobBlue: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: "#d8e7ff",
    bottom: 70,
    left: -40,
    opacity: 0.75,
  },
  heroCard: {
    backgroundColor: "#2f0b5d",
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: "#efb7ff",
  },
  eyebrow: {
    color: "#ffcef6",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  title: {
    color: "#ffffff",
    fontSize: 31,
    fontWeight: "700",
    lineHeight: 36,
    marginBottom: 10,
  },
  subtitle: {
    color: "#f7defd",
    fontSize: 15,
    lineHeight: 22,
  },
  sectionCard: {
    backgroundColor: "#ffffff",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#efc9ff",
    padding: 18,
    gap: 14,
  },
  sectionTitle: {
    color: "#4b1d8a",
    fontSize: 18,
    fontWeight: "700",
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  bulletText: {
    flex: 1,
    color: "#4e4560",
    fontSize: 15,
    lineHeight: 22,
  },
  primaryButton: {
    height: 52,
    borderRadius: 18,
    backgroundColor: "#5b1cdc",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#cfa9ff",
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
  secondaryButton: {
    height: 52,
    borderRadius: 18,
    backgroundColor: "#ffe7fb",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#efc9ff",
  },
  secondaryButtonText: {
    color: "#7922b3",
    fontSize: 15,
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(33, 10, 55, 0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  modalCard: {
    width: "100%",
    borderRadius: 24,
    backgroundColor: "#fff7ff",
    borderWidth: 1,
    borderColor: "#efc9ff",
    padding: 20,
    gap: 12,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#4b1d8a",
  },
  modalBody: {
    fontSize: 15,
    lineHeight: 22,
    color: "#5c4c73",
  },
  modalButton: {
    marginTop: 4,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#5b1cdc",
  },
  modalButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
});
