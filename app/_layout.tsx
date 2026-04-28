import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";

import { useColorScheme } from "@/hooks/use-color-scheme";
import { AuthProvider, useAuth } from "../features/auth/useAuth.js";
import { UiDataProvider } from "../store/ui-data-context.js";

export const unstable_settings = {
  anchor: "(tabs)",
};

function RootLayoutNav() {
  const { user, loading } = useAuth();

  console.log("🎯 RootLayoutNav Debug:", { user: user?.email, loading });

  // If still loading and no user, show loading screen
  if (loading && !user) {
    console.log(
      "⏳ Showing loading screen - loading:",
      loading,
      "user:",
      !!user,
    );
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  console.log("🎯 Rendering navigation - user exists:", !!user);
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {user ? (
        // User is logged in - show main app
        <>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="modal" options={{ presentation: "modal" }} />
          <Stack.Screen
            name="course/[id]"
            options={{ animation: "slide_from_right" }}
          />
        </>
      ) : (
        // User is not logged in - show auth screens
        <Stack.Screen name="(auth)" />
      )}
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <UiDataProvider>
          <ThemeProvider
            value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
          >
            <RootLayoutNav />
            <StatusBar style="auto" />
          </ThemeProvider>
        </UiDataProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
