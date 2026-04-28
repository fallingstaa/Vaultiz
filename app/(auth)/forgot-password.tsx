import { useRouter } from "expo-router";
import { sendPasswordResetEmail } from "firebase/auth";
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
import { auth } from "../../services/firebase";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleResetPassword = async () => {
    const nextEmail = email.trim();
    if (!nextEmail) {
      Alert.alert("Missing email", "Enter your account email.");
      return;
    }

    try {
      setSubmitting(true);
      await sendPasswordResetEmail(auth, nextEmail);
      Alert.alert("Email sent", "Password reset link sent to your email.");
      router.replace("/(auth)/login");
    } catch (error) {
      Alert.alert("Reset failed", error?.message || "Please try again.");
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
          <Text style={styles.title}>Forgot Password</Text>
          <Text style={styles.subtitle}>
            Enter your email and we will send a reset link.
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

            <Pressable
              style={[
                styles.primaryButton,
                submitting && styles.disabledButton,
              ]}
              onPress={handleResetPassword}
              disabled={submitting}
            >
              <Text style={styles.primaryButtonText}>
                {submitting ? "Sending..." : "Send Reset Link"}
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
