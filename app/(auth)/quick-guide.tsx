import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    Animated,
    Easing,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

const GUIDE_SECTIONS = [
  {
    title: "Home",
    body: "Edit your card, review your greeting, and manage your to-do list from one place.",
  },
  {
    title: "Courses and Schedule",
    body: "Create courses with weekly days, then see them expanded into your weekly schedule.",
  },
  {
    title: "Calendar and Settings",
    body: "Track events and todos in Calendar, then manage your account flow again from Settings.",
  },
];

export default function QuickGuideScreen() {
  const router = useRouter();
  const progress = useRef(new Animated.Value(0)).current;
  const [secondsLeft, setSecondsLeft] = useState(10);

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 10000,
      easing: Easing.linear,
      useNativeDriver: false,
    });

    animation.start(({ finished }) => {
      if (finished) {
        router.replace("/(auth)/auth-portal");
      }
    });

    const countdown = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) return 0;
        return prev - 1;
      });
    }, 1000);

    return () => {
      animation.stop();
      clearInterval(countdown);
    };
  }, [progress, router]);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Text style={styles.title}>Quick Guide</Text>
          <Pressable
            style={styles.skipPill}
            onPress={() => router.replace("/(auth)/auth-portal")}
          >
            <Text style={styles.skipPillText}>Skip</Text>
          </Pressable>
        </View>

        <Text style={styles.subtitle}>
          Animation mode is running. We will open auth options in {secondsLeft}
          s.
        </Text>

        <View style={styles.progressTrack}>
          <Animated.View
            style={[styles.progressFill, { width: progressWidth }]}
          />
        </View>

        {GUIDE_SECTIONS.map((section) => (
          <View key={section.title} style={styles.card}>
            <Text style={styles.cardTitle}>{section.title}</Text>
            <Text style={styles.cardBody}>{section.body}</Text>
          </View>
        ))}

        <Pressable style={styles.secondaryButton} onPress={() => router.back()}>
          <Text style={styles.secondaryButtonText}>Back to Welcome</Text>
        </Pressable>

        <Pressable
          style={styles.primaryButton}
          onPress={() => router.replace("/(auth)/auth-portal")}
        >
          <Text style={styles.primaryButtonText}>Continue Now</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f9f5ff",
  },
  content: {
    padding: 24,
    gap: 16,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#4b1d8a",
  },
  skipPill: {
    paddingHorizontal: 14,
    height: 34,
    borderRadius: 20,
    backgroundColor: "#ffe7fb",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#efc9ff",
  },
  skipPillText: {
    color: "#7a27b8",
    fontWeight: "700",
    fontSize: 13,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: "#6c538f",
  },
  progressTrack: {
    width: "100%",
    height: 10,
    borderRadius: 999,
    backgroundColor: "#e8d8ff",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: "#7c2bf2",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ebd7ff",
    padding: 18,
    gap: 8,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#4b1d8a",
  },
  cardBody: {
    fontSize: 15,
    lineHeight: 22,
    color: "#5f4e7b",
  },
  primaryButton: {
    height: 52,
    borderRadius: 18,
    backgroundColor: "#5b1cdc",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 16,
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
    color: "#7a27b8",
    fontSize: 16,
    fontWeight: "700",
  },
});
