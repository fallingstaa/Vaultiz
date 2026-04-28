import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { useAuth } from "../../features/auth/useAuth";

export default function SignupScreen() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSignup = async () => {
    const nextEmail = email.trim();

    if (!nextEmail || !password || !confirmPassword) {
      Alert.alert("Missing fields", "Complete all fields.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Password mismatch", "Passwords must match.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Weak password", "Password must be at least 6 characters.");
      return;
    }

    try {
      setSubmitting(true);
      await signUp(nextEmail, password);
      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert("Sign up failed", error?.message || "Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardWrap}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.content}>
          <Text style={styles.title}>Sign Up</Text>
          <Text style={styles.subtitle}>
            Create a new account to start using Vaultizz.
          </Text>

          <View style={styles.formCard}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor="#b19fd0"
              style={styles.input}
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              placeholder="At least 6 characters"
              placeholderTextColor="#b19fd0"
              style={styles.input}
            />

            <Text style={styles.label}>Confirm Password</Text>
            <TextInput
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Repeat password"
              placeholderTextColor="#b19fd0"
              style={styles.input}
            />

            <Pressable
              style={[
                styles.primaryButton,
                submitting && styles.disabledButton,
              ]}
              onPress={handleSignup}
              disabled={submitting}
            >
              <Text style={styles.primaryButtonText}>
                {submitting ? "Creating..." : "Create Account"}
              </Text>
            </Pressable>

            <Pressable
              style={styles.secondaryButton}
              onPress={() => router.replace("/(auth)/auth-portal")}
            >
              <Text style={styles.secondaryButtonText}>
                Back to Auth Options
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f9f5ff",
  },
  keyboardWrap: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 34,
    fontWeight: "700",
    color: "#4b1d8a",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: "#6f5a93",
    marginBottom: 20,
  },
  formCard: {
    backgroundColor: "#ffffff",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#ead7ff",
    padding: 18,
  },
  label: {
    fontSize: 13,
    color: "#6b4ea0",
    fontWeight: "700",
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e6d9ff",
    backgroundColor: "#f9f3ff",
    paddingHorizontal: 12,
    fontSize: 15,
    color: "#3a2858",
  },
  primaryButton: {
    marginTop: 20,
    height: 52,
    borderRadius: 18,
    backgroundColor: "#5b1cdc",
    alignItems: "center",
    justifyContent: "center",
  },
  disabledButton: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  secondaryButton: {
    marginTop: 12,
    height: 52,
    borderRadius: 18,
    backgroundColor: "#ffe8fc",
    borderWidth: 1,
    borderColor: "#efc9ff",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: "#7a27b8",
    fontSize: 16,
    fontWeight: "700",
  },
});
