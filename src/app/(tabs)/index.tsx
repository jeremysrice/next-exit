import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type StopType = "restroom" | "food";

type Stop = {
  id: string;
  title: string;
  type: StopType;
  saved: boolean;
};

// The one place that maps a stop type to its color and label.
const STOP_TYPES: Record<StopType, { color: string; label: string }> = {
  restroom: { color: "#E5484D", label: "Restroom" },
  food: { color: "#FCBA28", label: "Food" },
};

const INITIAL_STOPS: Stop[] = [
  { id: "1", title: "Exit 42 – Rest Area", type: "restroom", saved: false },
  { id: "2", title: "Exit 57 – Cracker Barrel", type: "food", saved: false },
  { id: "3", title: "Exit 63 – Buc-ee's", type: "food", saved: false },
];

export default function NearbyScreen() {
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
        {stops.map((stop) => {
          const { color, label } = STOP_TYPES[stop.type];
          return (
            <View key={stop.id} style={styles.row}>
              <View style={styles.stopInfo}>
                <Text style={styles.stopTitle}>{stop.title}</Text>
                <Text style={styles.stopType}>{label}</Text>
              </View>
              <Pressable
                onPress={() => toggleSaved(stop.id)}
                style={[
                  styles.saveButton,
                  { borderColor: color },
                  stop.saved && { backgroundColor: color },
                ]}
                accessibilityRole="button"
                accessibilityLabel={`${stop.saved ? "Saved" : "Save"} ${stop.title}`}
                accessibilityState={{ selected: stop.saved }}
              >
                <Text
                  style={[
                    styles.saveButtonText,
                    stop.saved ? styles.saveButtonTextActive : { color },
                  ]}
                >
                  {stop.saved ? "Saved" : "Save"}
                </Text>
              </Pressable>
            </View>
          );
        })}

        <Pressable style={styles.addButton} accessibilityRole="button">
          <Text style={styles.addButtonText}>Add stop</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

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
  stopInfo: {
    flex: 1,
  },
  stopTitle: {
    fontSize: 16,
    color: "#FFFFFF",
  },
  stopType: {
    fontSize: 13,
    color: "#B3B3B3",
    marginTop: 2,
  },
  saveButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  saveButtonText: {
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
