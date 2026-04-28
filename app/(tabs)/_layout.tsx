import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { StyleSheet, View } from "react-native";

import { HapticTab } from "@/components/haptic-tab";

type TabIconProps = {
  tab: "home" | "courses" | "schedule" | "calendar" | "settings";
  focused: boolean;
};

function TabIcon({ tab, focused }: TabIconProps) {
  const icons = {
    home: {
      active: "home",
      inactive: "home-outline",
    },
    courses: {
      active: "folder",
      inactive: "folder-outline",
    },
    schedule: {
      active: "time",
      inactive: "time-outline",
    },
    calendar: {
      active: "calendar",
      inactive: "calendar-outline",
    },
    settings: {
      active: "settings",
      inactive: "settings-outline",
    },
  } as const;

  return (
    <View style={styles.iconShell}>
      {focused ? (
        <>
          <Ionicons
            size={23}
            name={icons[tab].active}
            color="#1f1a18"
            style={styles.iconBack}
          />
          <Ionicons
            size={20}
            name={icons[tab].active}
            color="#FFD400"
            style={styles.iconFront}
          />
        </>
      ) : (
        <Ionicons size={22} name={icons[tab].inactive} color="#7c716b" />
      )}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#2a2322",
        tabBarInactiveTintColor: "#2a2322",
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          height: 82,
          borderTopWidth: 1,
          borderTopColor: "#ded7d2",
          backgroundColor: "#fffdfb",
          paddingTop: 10,
          paddingBottom: 10,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginTop: 4,
          color: "#2a2322",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ focused }) => <TabIcon tab="home" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="courses"
        options={{
          title: "Courses",
          tabBarIcon: ({ focused }) => (
            <TabIcon tab="courses" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="schedule"
        options={{
          title: "Schedule",
          tabBarIcon: ({ focused }) => (
            <TabIcon tab="schedule" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: "Calendar",
          tabBarIcon: ({ focused }) => (
            <TabIcon tab="calendar" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ focused }) => (
            <TabIcon tab="settings" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconShell: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBack: {
    position: "absolute",
  },
  iconFront: {
    position: "absolute",
  },
});
