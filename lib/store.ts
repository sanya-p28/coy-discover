import fs from "fs";
import path from "path";
import { INITIAL_PROFILES, PublicProfile, SeedProfile } from "./seed";

export interface SwipeRecord {
  profileId: string;
  direction: "like" | "pass";
  matched: boolean;
  timestamp: string;
}

interface StoreState {
  swipes: SwipeRecord[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const PROFILES_FILE = path.join(DATA_DIR, "profiles.json");
const SWIPES_FILE = path.join(DATA_DIR, "swipes.json");

function ensureStorage() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(PROFILES_FILE)) {
    fs.writeFileSync(PROFILES_FILE, JSON.stringify(INITIAL_PROFILES, null, 2), "utf-8");
  }
  if (!fs.existsSync(SWIPES_FILE)) {
    const initialState: StoreState = { swipes: [] };
    fs.writeFileSync(SWIPES_FILE, JSON.stringify(initialState, null, 2), "utf-8");
  }
}

function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

function readProfiles(): SeedProfile[] {
  ensureStorage();
  const raw = stripBom(fs.readFileSync(PROFILES_FILE, "utf-8"));
  return JSON.parse(raw) as SeedProfile[];
}

function readState(): StoreState {
  ensureStorage();
  const raw = stripBom(fs.readFileSync(SWIPES_FILE, "utf-8"));
  return JSON.parse(raw) as StoreState;
}

function writeState(state: StoreState) {
  ensureStorage();
  fs.writeFileSync(SWIPES_FILE, JSON.stringify(state, null, 2), "utf-8");
}

function sanitizeProfile(profile: SeedProfile): PublicProfile {
  const { likedCurrentUser: _hidden, ...publicFields } = profile;
  return publicFields;
}

export function getUnswipedFeed(): PublicProfile[] {
  const profiles = readProfiles();
  const { swipes } = readState();
  const swipedIds = new Set(swipes.map((s) => s.profileId));

  return profiles
    .filter((p) => !swipedIds.has(p.id))
    .map(sanitizeProfile);
}

export function recordSwipe(
  profileId: string,
  direction: "like" | "pass"
): { matched: boolean; match?: PublicProfile; alreadySwiped?: boolean } {
  const profiles = readProfiles();
  const target = profiles.find((p) => p.id === profileId);
  if (!target) {
    throw new Error("Profile not found");
  }

  const state = readState();
  const existing = state.swipes.find((s) => s.profileId === profileId);
  if (existing) {
    return {
      matched: existing.matched,
      match: existing.matched ? sanitizeProfile(target) : undefined,
      alreadySwiped: true,
    };
  }

  const isMatch = direction === "like" && target.likedCurrentUser === true;

  state.swipes.push({
    profileId,
    direction,
    matched: isMatch,
    timestamp: new Date().toISOString(),
  });

  writeState(state);

  return {
    matched: isMatch,
    match: isMatch ? sanitizeProfile(target) : undefined,
  };
}

export function getMutualMatches(): (PublicProfile & { matchedAt: string })[] {
  const profiles = readProfiles();
  const { swipes } = readState();
  const matchedSwipes = swipes.filter((s) => s.matched);

  return matchedSwipes
    .map((s) => {
      const profile = profiles.find((p) => p.id === s.profileId);
      if (!profile) return null;
      return {
        ...sanitizeProfile(profile),
        matchedAt: s.timestamp,
      };
    })
    .filter((item): item is PublicProfile & { matchedAt: string } => item !== null)
    .reverse();
}