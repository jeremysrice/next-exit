import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { SEED_STOPS, STORAGE_KEY, type Stop } from "@/data/stops";

// The saved stops list, or the seed stops if nothing usable is saved.
async function loadStops(): Promise<Stop[]> {
  const json = await AsyncStorage.getItem(STORAGE_KEY);
  if (json === null) return SEED_STOPS;
  const saved: unknown = JSON.parse(json);
  return Array.isArray(saved) ? (saved as Stop[]) : SEED_STOPS;
}

export default function StopDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // undefined = still loading, null = no stop with this id.
  const [stop, setStop] = useState<Stop | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    loadStops()
      .catch((error) => {
        console.warn("Couldn't load saved stops", error);
        return SEED_STOPS;
      })
      .then((stops) => {
        if (!cancelled) setStop(stops.find((s) => s.id === id) ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const title =
    stop === undefined ? "Stop" : stop === null ? "Stop not found" : stop.name;

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title,
          headerStyle: styles.header,
          headerTintColor: "#FFFFFF",
          // Fills the whole screen behind the 600-wide column.
          contentStyle: styles.screen,
        }}
      />

      {stop === undefined ? (
        <Text style={styles.body}>Loading…</Text>
      ) : stop === null ? (
        <>
          <Text style={styles.heading}>Stop not found</Text>
          <Text style={styles.body}>
            {"There's no stop with this ID. It may have been removed."}
          </Text>
        </>
      ) : (
        <>
          <Text style={styles.heading}>{stop.name}</Text>
          <Text style={styles.body}>
            {stop.saved ? "Saved" : "Not saved yet"}
          </Text>
          <Text style={styles.placeholder}>
            Restroom, food, and cleanliness details coming soon.
          </Text>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    paddingHorizontal: 20,
    // Full width on phones; capped and centered on tablets and wide browsers.
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
  },
  header: {
    backgroundColor: "#121212",
  },
  screen: {
    backgroundColor: "#121212",
  },
  heading: {
    // About 1.5x the 16pt body text: clearly a heading, but not a banner.
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    marginTop: 16,
    marginBottom: 8,
  },
  body: {
    fontSize: 16,
    color: "#FFFFFF",
    marginTop: 8,
  },
  placeholder: {
    fontSize: 15,
    color: "#8A8A8A",
    marginTop: 16,
  },
});
