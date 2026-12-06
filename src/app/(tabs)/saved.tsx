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
    // Full width on phones; capped and centered on tablets and wide browsers.
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
  },
  heading: {
    // About 1.5x the 16pt body text: clearly a heading, but not a banner.
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    marginTop: 16,
    marginBottom: 20,
  },
  list: {
    gap: 12,
  },
  row: {
    justifyContent: "center",
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    // At least 48 tall (Android's touch minimum; above iOS's 44).
    minHeight: 48,
  },
  rowText: {
    fontSize: 16,
    color: "#FFFFFF",
  },
});
