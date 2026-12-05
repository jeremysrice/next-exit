import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Stop = {
  id: string;
  title: string;
  saved: boolean;
};

const INITIAL_STOPS: Stop[] = [
  { id: "1", title: "Exit 42 – Sheetz", saved: false },
  { id: "2", title: "Exit 57 – Cracker Barrel", saved: false },
  { id: "3", title: "Exit 63 – Buc-ee's", saved: false },
];

export default function Index() {
  const [stops, setStops] = useState<Stop[]>(INITIAL_STOPS);

  function toggleSaved(id: string) {
    setStops((current) =>
      current.map((stop) =>
        stop.id === id ? { ...stop, saved: !stop.saved } : stop,
      ),
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>NextExit</Text>
      <Text style={styles.subtitle}>
        Clean restrooms and good food, one exit ahead.
      </Text>

      <View style={styles.list}>
        {stops.map((stop) => (
          <View key={stop.id} style={styles.row}>
            <Text style={styles.stopTitle}>{stop.title}</Text>
            <Pressable
              onPress={() => toggleSaved(stop.id)}
              style={[styles.saveButton, stop.saved && styles.saveButtonActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: stop.saved }}
            >
              <Text
                style={[
                  styles.saveButtonText,
                  stop.saved && styles.saveButtonTextActive,
                ]}
              >
                {stop.saved ? "Saved" : "Save"}
              </Text>
            </Pressable>
          </View>
        ))}

        <Pressable style={styles.addButton} accessibilityRole="button">
          <Text style={styles.addButtonText}>Add stop</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const AMBER = "#FCBA28";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: "800",
    color: "#FFFFFF",
    marginTop: 16,
  },
  subtitle: {
    fontSize: 16,
    color: "#B3B3B3",
    marginTop: 4,
    marginBottom: 24,
  },
  list: {
    gap: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
  stopTitle: {
    flex: 1,
    fontSize: 16,
    color: "#FFFFFF",
  },
  saveButton: {
    borderWidth: 1,
    borderColor: AMBER,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  saveButtonActive: {
    backgroundColor: AMBER,
  },
  saveButtonText: {
    color: AMBER,
    fontWeight: "600",
  },
  saveButtonTextActive: {
    color: "#121212",
  },
  addButton: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#555555",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
