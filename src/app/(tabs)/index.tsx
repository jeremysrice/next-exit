import Ionicons from "@expo/vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  GestureDetector,
  // Gesture Handler's Pressable is cancelled when the parent pan takes over,
  // so a swipe never counts as a tap. (React Native's Pressable is still used
  // for the Add button.)
  Pressable as GesturePressable,
  usePanGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { SEED_STOPS, STORAGE_KEY, type Stop } from "@/data/stops";

const SWIPE_THRESHOLD = 120;

function StopCard({
  stop,
  onToggleSaved,
}: {
  stop: Stop;
  onToggleSaved: (id: string) => void;
}) {
  const translateX = useSharedValue(0);

  const pan = usePanGesture({
    // Start only on a rightward drag; a vertical drag fails it so the list can scroll.
    activeOffsetX: 10,
    failOffsetY: [-10, 10],
    onUpdate: (e) => {
      "worklet";
      translateX.value = Math.max(0, e.translationX);
    },
    onDeactivate: (e) => {
      "worklet";
      if (e.translationX > SWIPE_THRESHOLD) {
        scheduleOnRN(onToggleSaved, stop.id);
      }
      translateX.value = withSpring(0);
    },
  });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={[styles.card, stop.saved && styles.cardSaved, animatedStyle]}
        accessible
        accessibilityLabel={`${stop.name}${stop.saved ? ", saved" : ""}`}
        accessibilityRole="link"
        accessibilityHint="Opens stop details. Swipe right to save or unsave"
        accessibilityActions={[
          { name: "activate", label: "Open details" },
          { name: "toggleSaved", label: "Toggle saved" },
        ]}
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === "toggleSaved") {
            onToggleSaved(stop.id);
          } else {
            router.push({ pathname: "/stop/[id]", params: { id: stop.id } });
          }
        }}
      >
        {/* Not a <Link>: on web, Link renders an <a href>, which the browser
            drags as a link and which fires a click even after a swipe. */}
        <GesturePressable
          style={styles.cardLink}
          onPress={() =>
            router.push({ pathname: "/stop/[id]", params: { id: stop.id } })
          }
        >
          <Text style={[styles.cardText, stop.saved && styles.cardTextSaved]}>
            {stop.name}
          </Text>
          {stop.saved && <Text style={styles.savedLabel}>Saved</Text>}
        </GesturePressable>
      </Animated.View>
    </GestureDetector>
  );
}

export default function NearbyScreen() {
  const [stops, setStops] = useState<Stop[]>(SEED_STOPS);
  const [newStop, setNewStop] = useState("");
  // Stays false until the saved stops have been read, so the seed stops
  // never overwrite saved data before it loads.
  const hasLoaded = useRef(false);
  // Message for the error banner; null hides it.
  const [storageError, setStorageError] = useState<string | null>(null);
  // True until the saved stops have been read (or the read has failed).
  const [isLoading, setIsLoading] = useState(true);

  // On mount: load saved stops, if any.
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const json = await AsyncStorage.getItem(STORAGE_KEY);
        if (cancelled || json === null) return;
        const saved: unknown = JSON.parse(json);
        if (Array.isArray(saved)) setStops(saved as Stop[]);
      } catch (error) {
        console.warn("Couldn't load saved stops", error);
        if (!cancelled) setStorageError("Couldn't load your saved stops.");
      } finally {
        hasLoaded.current = true;
        if (!cancelled) setIsLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // Whenever stops change: save them.
  useEffect(() => {
    if (!hasLoaded.current) return;
    async function save() {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(stops));
      } catch (error) {
        console.warn("Couldn't save stops", error);
        setStorageError("Couldn't save your changes.");
      }
    }
    save();
  }, [stops]);

  const trimmed = newStop.trim();

  function addStop() {
    if (!trimmed) return;
    setStops((current) => [
      ...current,
      { id: Date.now().toString(), name: trimmed, saved: false },
    ]);
    setNewStop("");
  }

  function toggleSaved(id: string) {
    setStops((current) =>
      current.map((stop) =>
        stop.id === id ? { ...stop, saved: !stop.saved } : stop,
      ),
    );
  }

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, styles.loading]}>
        <ActivityIndicator />
      </SafeAreaView>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={styles.container}>
        {storageError && (
          <View style={styles.errorBanner} accessibilityRole="alert">
            <Text style={styles.errorText}>{storageError}</Text>
            <Pressable
              onPress={() => setStorageError(null)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Dismiss error"
            >
              <Ionicons name="close" size={20} color="#121212" />
            </Pressable>
          </View>
        )}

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
            <StopCard stop={item} onToggleSaved={toggleSaved} />
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="car-outline" size={48} color="#8A8A8A" />
              <Text style={styles.emptyText}>
                No stops yet. Add one above to get started.
              </Text>
            </View>
          }
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          style={styles.listView}
        />
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const AMBER = "#FCBA28";
const DANGER = "#FF6B6B";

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
  loading: {
    justifyContent: "center",
    alignItems: "center",
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: DANGER,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginTop: 16,
  },
  errorText: {
    flex: 1,
    color: "#121212",
    fontSize: 14,
    fontWeight: "600",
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
    // Lets the content fill the list's height, so the empty state can center in it.
    flexGrow: 1,
    gap: 12,
    paddingBottom: 20,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    color: "#8A8A8A",
    textAlign: "center",
  },
  card: {
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
  },
  // The padding lives on the link so the whole card is tappable.
  cardLink: {
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    // At least 48 tall (Android's touch minimum; above iOS's 44).
    minHeight: 48,
  },
  cardSaved: {
    backgroundColor: AMBER,
  },
  cardText: {
    fontSize: 16,
    color: "#FFFFFF",
  },
  cardTextSaved: {
    color: "#121212",
    fontWeight: "600",
  },
  savedLabel: {
    fontSize: 13,
    color: "#121212",
    marginTop: 2,
  },
});
