// Shared stop data used by the Nearby screen and the stop detail screen.

export type Stop = {
  id: string;
  name: string;
  saved: boolean;
};

export const SEED_STOPS: Stop[] = [
  { id: "1", name: "Exit 42 – Rest Area", saved: false },
  { id: "2", name: "Exit 57 – Cracker Barrel", saved: false },
  { id: "3", name: "Exit 63 – Buc-ee's", saved: false },
];

// The AsyncStorage key the stops list is saved under.
export const STORAGE_KEY = "stops";
