import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Placeholder rows; the values become working controls later.
const PLACEHOLDER_SETTINGS = [
  { id: "food-type", label: "Food type", value: "Any" },
  { id: "min-rating", label: "Minimum rating", value: "4+ stars" },
  { id: "distance", label: "Distance", value: "10 mi" },
];

export default function SettingsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Settings</Text>

      <View style={styles.list}>
        {PLACEHOLDER_SETTINGS.map((setting) => (
          <View key={setting.id} style={styles.row}>
            <Text style={styles.label}>{setting.label}</Text>
            <Text style={styles.value}>{setting.value}</Text>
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  label: {
    fontSize: 16,
    color: "#FFFFFF",
  },
  value: {
    fontSize: 16,
    color: "#8A8A8A",
  },
});
