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
  RefreshControl,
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

import {
  fetchNearbyPlaces,
  KIND_LABELS,
  NEXT_EXIT,
  type Place,
} from "@/api/nearbyPlaces";
import { SEED_STOPS, STORAGE_KEY, type Stop } from "@/data/stops";

const SWIPE_THRESHOLD = 120;

type NearbyState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; places: Place[] };

// Demo control so a reviewer can see each state without a real network failure.
type PreviewMode = "live" | "loading" | "error" | "empty";

const PREVIEW_OPTIONS: { mode: PreviewMode; label: string }[] = [
  { mode: "live", label: "Live" },
  { mode: "loading", label: "Loading" },
  { mode: "error", label: "Error" },
  { mode: "empty", label: "Empty" },
];

// The states the forced modes show. None of them touch the network.
const PREVIEW_STATES: Record<Exclude<PreviewMode, "live">, NearbyState> = {
  loading: { status: "loading" },
  error: {
    status: "error",
    message: "(Preview only: no request was made.)",
  },
  empty: { status: "ready", places: [] },
};

// Demo control for the saved stops list. "empty" only changes what the list
// shows; the stops themselves (and AsyncStorage) are left alone.
type StopsPreviewMode = "live" | "empty";

const STOPS_PREVIEW_OPTIONS: { mode: StopsPreviewMode; label: string }[] = [
  { mode: "live", label: "Live" },
  { mode: "empty", label: "Empty" },
];

/** Fetches nearby places and turns the outcome into a section state. Never throws. */
async function loadNearbyState(): Promise<NearbyState> {
  try {
    return { status: "ready", places: await fetchNearbyPlaces() };
  } catch (error) {
    console.warn("Couldn't load nearby stops", error);
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Please try again.",
    };
  }
}

function NextExitStops({
  state,
  onRetry,
  preview,
  onPreviewChange,
}: {
  state: NearbyState;
  onRetry: () => void;
  preview: PreviewMode;
  onPreviewChange: (mode: PreviewMode) => void;
}) {
  return (
    <View style={styles.nearby}>
      <View style={styles.nearbyHeader}>
        <View style={styles.nearbyTitleBlock}>
          <Text style={styles.nearbyTitle} accessibilityRole="header">
            Stops near the next exit
          </Text>
          <Text style={styles.nearbySubtitle}>{NEXT_EXIT.label}</Text>
        </View>
        {/* Pull-to-refresh doesn't work in desktop browsers
            (react-native-web's RefreshControl does nothing), so web gets a button. */}
        {Platform.OS === "web" && state.status !== "loading" && (
          <Pressable
            onPress={onRetry}
            style={styles.refreshButton}
            accessibilityRole="button"
            accessibilityLabel="Refresh stops near the next exit"
          >
            <Ionicons name="refresh" size={16} color={AMBER} />
            <Text style={styles.refreshButtonText}>Refresh</Text>
          </Pressable>
        )}
      </View>

      <View
        style={styles.previewRow}
        accessibilityRole="radiogroup"
        accessibilityLabel="Preview state"
      >
        <Text style={styles.previewLabel}>Preview state:</Text>
        {PREVIEW_OPTIONS.map(({ mode, label }) => {
          const selected = preview === mode;
          return (
            <Pressable
              key={mode}
              onPress={() => onPreviewChange(mode)}
              style={[
                styles.previewButton,
                selected && styles.previewButtonSelected,
              ]}
              hitSlop={6}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
            >
              <Text
                style={[
                  styles.previewButtonText,
                  selected && styles.previewButtonTextSelected,
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {state.status === "loading" && (
        <View style={styles.nearbyStatus}>
          <ActivityIndicator
            color={AMBER}
            accessibilityLabel="Loading nearby stops"
          />
        </View>
      )}

      {state.status === "error" && (
        <View style={styles.nearbyStatus} accessibilityRole="alert">
          <Text style={styles.nearbyMessage}>
            Couldn&apos;t load nearby stops. {state.message}
          </Text>
          <Pressable
            onPress={onRetry}
            style={styles.retryButton}
            accessibilityRole="button"
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </Pressable>
        </View>
      )}

      {state.status === "ready" && state.places.length === 0 && (
        <View style={styles.nearbyStatus}>
          <Text style={styles.nearbyMessage}>
            No stops found near this exit.
          </Text>
        </View>
      )}

      {state.status === "ready" && state.places.length > 0 && (
        <View style={styles.placeList}>
          {state.places.map((place) => (
            <View
              key={place.id}
              style={styles.placeRow}
              accessible
              accessibilityLabel={`${place.name}, ${KIND_LABELS[place.kind]}`}
            >
              <Text style={styles.placeName} numberOfLines={1}>
                {place.name}
              </Text>
              <Text style={styles.placeKind}>{KIND_LABELS[place.kind]}</Text>
            </View>
          ))}
        </View>
      )}

      {Platform.OS !== "web" && (
        <Text style={styles.nearbyHint}>Pull down to refresh</Text>
      )}
      <Text style={styles.attribution}>Data © OpenStreetMap contributors</Text>
    </View>
  );
}

function StopsPreviewRow({
  preview,
  onPreviewChange,
}: {
  preview: StopsPreviewMode;
  onPreviewChange: (mode: StopsPreviewMode) => void;
}) {
  return (
    <View
      style={styles.previewRow}
      accessibilityRole="radiogroup"
      accessibilityLabel="Saved stops preview"
    >
      <Text style={styles.previewLabel}>Saved stops preview:</Text>
      {STOPS_PREVIEW_OPTIONS.map(({ mode, label }) => {
        const selected = preview === mode;
        return (
          <Pressable
            key={mode}
            onPress={() => onPreviewChange(mode)}
            style={[
              styles.previewButton,
              selected && styles.previewButtonSelected,
            ]}
            hitSlop={6}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
          >
            <Text
              style={[
                styles.previewButtonText,
                selected && styles.previewButtonTextSelected,
              ]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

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

  // "Stops near the next exit" section.
  const [nearby, setNearby] = useState<NearbyState>({ status: "loading" });
  const [isRefreshing, setIsRefreshing] = useState(false);
  // Counts requests, so a slow older response can't overwrite a newer one.
  const nearbyRequest = useRef(0);
  // Demo control: "live" shows the real fetch; the others force a state.
  const [preview, setPreview] = useState<PreviewMode>("live");
  const shownNearby = preview === "live" ? nearby : PREVIEW_STATES[preview];
  // Demo control for the saved stops list. Only the displayed data changes,
  // so the save effect below never runs because of it.
  const [stopsPreview, setStopsPreview] = useState<StopsPreviewMode>("live");
  const shownStops = stopsPreview === "live" ? stops : [];

  // On mount: load nearby stops (the state already starts as "loading").
  useEffect(() => {
    let cancelled = false;
    const request = ++nearbyRequest.current;
    loadNearbyState().then((next) => {
      if (!cancelled && request === nearbyRequest.current) setNearby(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // "retry" swaps the section for the loading state; "pull" keeps it visible
  // behind the pull-to-refresh spinner.
  async function reloadNearby(mode: "retry" | "pull") {
    const request = ++nearbyRequest.current;
    if (mode === "retry") setNearby({ status: "loading" });
    if (mode === "pull") setIsRefreshing(true);
    const next = await loadNearbyState();
    if (request === nearbyRequest.current) {
      setNearby(next);
      setIsRefreshing(false);
    }
  }

  // Retry (and web Refresh) in a forced preview state just returns to Live.
  function retryNearby() {
    if (preview !== "live") {
      setPreview("live");
      return;
    }
    reloadNearby("retry");
  }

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
    // So the new stop shows right away, even if Empty was being previewed.
    setStopsPreview("live");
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
          data={shownStops}
          keyExtractor={(stop) => stop.id}
          renderItem={({ item }) => (
            <StopCard stop={item} onToggleSaved={toggleSaved} />
          )}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <NextExitStops
                state={shownNearby}
                onRetry={retryNearby}
                preview={preview}
                onPreviewChange={setPreview}
              />
              <StopsPreviewRow
                preview={stopsPreview}
                onPreviewChange={setStopsPreview}
              />
            </View>
          }
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => reloadNearby("pull")}
              tintColor={AMBER}
              colors={[AMBER]}
            />
          }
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
  listHeader: {
    gap: 12,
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
  nearby: {
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  nearbyHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  nearbyTitleBlock: {
    flex: 1,
    gap: 2,
  },
  nearbyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  nearbySubtitle: {
    fontSize: 13,
    color: "#8A8A8A",
  },
  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: AMBER,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  refreshButtonText: {
    color: AMBER,
    fontSize: 14,
    fontWeight: "600",
  },
  previewRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
  },
  previewLabel: {
    fontSize: 12,
    color: "#8A8A8A",
  },
  previewButton: {
    borderWidth: 1,
    borderColor: "#3A3A3A",
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
    minHeight: 28,
    justifyContent: "center",
  },
  previewButtonSelected: {
    backgroundColor: AMBER,
    borderColor: AMBER,
  },
  previewButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#C8C8C8",
  },
  previewButtonTextSelected: {
    color: "#121212",
  },
  nearbyStatus: {
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  nearbyMessage: {
    fontSize: 15,
    color: "#C8C8C8",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: AMBER,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 18,
    minHeight: 44,
    justifyContent: "center",
  },
  retryButtonText: {
    color: "#121212",
    fontSize: 15,
    fontWeight: "700",
  },
  placeList: {
    gap: 8,
  },
  placeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 6,
  },
  placeName: {
    flex: 1,
    fontSize: 15,
    color: "#FFFFFF",
  },
  placeKind: {
    fontSize: 13,
    color: AMBER,
    fontWeight: "600",
  },
  nearbyHint: {
    fontSize: 12,
    color: "#8A8A8A",
    textAlign: "center",
  },
  attribution: {
    fontSize: 11,
    color: "#6A6A6A",
    textAlign: "center",
  },
});
