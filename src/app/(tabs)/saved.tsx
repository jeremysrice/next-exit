import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Placeholder data until saved stops are shared between tabs.
const PLACEHOLDER_SAVED = [
  { id: "1", title: "Exit 42 – Rest Area" },
  { id: "2", title: "Exit 57 – Cracker Barrel" },
  { id: "3", title: "Exit 63 – Buc-ee's" },
];

export default function SavedScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Saved</Text>

      <View style={styles.list}>
        {PLACEHOLDER_SAVED.map((stop) => (
          <View key={stop.id} style={styles.row}>
            <Text style={styles.rowText}>{stop.title}</Text>
          </View>
        ))}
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
  heading: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
    marginTop: 16,
    marginBottom: 20,
  },
  list: {
    gap: 12,
  },
  row: {
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  rowText: {
    fontSize: 16,
    color: "#FFFFFF",
  },
});
