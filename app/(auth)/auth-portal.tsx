import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";

export default function AuthPortalScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <View style={styles.blobA} />
        <View style={styles.blobB} />

        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>Choose How To Continue</Text>
          <Text style={styles.heroSubtitle}>
            Sign in, create a new account, or reset your password.
          </Text>
        </View>

        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push("/(auth)/login")}
        >
          <Ionicons name="log-in-outline" size={18} color="#ffffff" />
          <Text style={styles.primaryButtonText}>Sign In</Text>
        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          onPress={() => router.push("/(auth)/signup")}
        >
          <Ionicons name="person-add-outline" size={18} color="#6e1cb8" />
          <Text style={styles.secondaryButtonText}>Sign Up</Text>
        </Pressable>

        <Pressable
          style={styles.tertiaryButton}
          onPress={() => router.push("/(auth)/forgot-password")}
        >
          <Ionicons name="help-circle-outline" size={18} color="#5c4680" />
          <Text style={styles.tertiaryButtonText}>Forgot Password</Text>
        </Pressable>

        <Pressable
          style={styles.linkButton}
          onPress={() => router.replace("/(auth)/welcome")}
        >
          <Text style={styles.linkButtonText}>Back To Welcome</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fdf7ff",
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    gap: 14,
    overflow: "hidden",
  },
  blobA: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 999,
    backgroundColor: "#ffd3f5",
    top: 40,
    right: -55,
  },
  blobB: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: "#d7e5ff",
    bottom: 80,
    left: -50,
  },
  heroCard: {
    borderRadius: 24,
    backgroundColor: "#3d1276",
    borderWidth: 1,
    borderColor: "#f3c6ff",
    padding: 20,
    marginBottom: 8,
  },
  heroTitle: {
    color: "#ffffff",
    fontSize: 29,
    fontWeight: "700",
    marginBottom: 8,
  },
  heroSubtitle: {
    color: "#f0defa",
    fontSize: 15,
    lineHeight: 22,
  },
  primaryButton: {
    height: 52,
    borderRadius: 16,
    backgroundColor: "#5b1cdc",
    borderWidth: 1,
    borderColor: "#d8b8ff",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 16,
  },
  secondaryButton: {
    height: 52,
    borderRadius: 16,
    backgroundColor: "#ffe9fc",
    borderWidth: 1,
    borderColor: "#efcbff",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  secondaryButtonText: {
    color: "#6e1cb8",
    fontWeight: "700",
    fontSize: 16,
  },
  tertiaryButton: {
    height: 52,
    borderRadius: 16,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5d6ff",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  tertiaryButtonText: {
    color: "#5c4680",
    fontWeight: "700",
    fontSize: 16,
  },
  linkButton: {
    marginTop: 8,
    alignItems: "center",
    justifyContent: "center",
    height: 40,
  },
  linkButtonText: {
    color: "#7f52be",
    fontSize: 14,
    fontWeight: "700",
  },
});
