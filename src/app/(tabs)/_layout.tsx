import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router/js-tabs";
import { StyleSheet } from "react-native";

const AMBER = "#FCBA28";
const MUTED = "#8A8A8A";

// tabBarIcon types `color` as React Native's ColorValue (which allows null and
// numbers), but Ionicons' color prop rejects both. The tints above are hex strings,
// so `color` is always a string here and the `as string` casts below are safe.

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: AMBER,
        tabBarInactiveTintColor: MUTED,
        tabBarStyle: styles.tabBar,
        headerStyle: styles.header,
        headerTintColor: "#FFFFFF",
        sceneStyle: styles.scene,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Nearby",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="location" color={color as string} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: "Saved",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="star" color={color as string} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings" color={color as string} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#121212",
    borderTopColor: "#2A2A2A",
  },
  header: {
    backgroundColor: "#121212",
  },
  scene: {
    backgroundColor: "#121212",
  },
});
