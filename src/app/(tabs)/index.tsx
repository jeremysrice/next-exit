import { useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Stop = {
  id: string;
  name: string;
  saved: boolean;
};

const SEED_STOPS: Stop[] = [
  { id: "1", name: "Exit 42 – Rest Area", saved: false },
  { id: "2", name: "Exit 57 – Cracker Barrel", saved: false },
  { id: "3", name: "Exit 63 – Buc-ee's", saved: false },
];

export default function NearbyScreen() {
  const [stops, setStops] = useState<Stop[]>(SEED_STOPS);
  const [newStop, setNewStop] = useState("");

  const trimmed = newStop.trim();

  function addStop() {
    if (!trimmed) return;
    setStops((current) => [
      ...current,
      { id: Date.now().toString(), name: trimmed, saved: false },
    ]);
    setNewStop("");
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.form}>
        <TextInput
          style={styles.input}
          value={newStop}
          onChangeText={setNewStop}
          onSubmitEditing={addStop}
          placeholder="New stop name"
          placeholderTextColor="#8A8A8A"
          returnKeyType="done"
          accessibilityLabel="New stop name"
        />
        <Pressable
          onPress={addStop}
          disabled={!trimmed}
          style={[styles.addButton, !trimmed && styles.addButtonDisabled]}
          accessibilityRole="button"
          accessibilityState={{ disabled: !trimmed }}
        >
          <Text style={styles.addButtonText}>Add</Text>
        </Pressable>
      </View>

      <FlatList
        data={stops}
        keyExtractor={(stop) => stop.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardText}>{item.name}</Text>
          </View>
        )}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        style={styles.listView}
      />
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
  form: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 16,
    marginBottom: 20,
  },
  input: {
    flex: 1,
    backgroundColor: "#1E1E1E",
    color: "#FFFFFF",
    fontSize: 16,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  addButton: {
    backgroundColor: AMBER,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 18,
  },
  addButtonDisabled: {
    opacity: 0.4,
  },
  addButtonText: {
    color: "#121212",
    fontSize: 16,
    fontWeight: "700",
  },
  listView: {
    flex: 1,
  },
  list: {
    gap: 12,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  cardText: {
    fontSize: 16,
    color: "#FFFFFF",
  },
});
