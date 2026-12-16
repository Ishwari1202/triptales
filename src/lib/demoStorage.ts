import { PREVIEW_USER, SAMPLE_TRIPS } from '../data/sampleTrips';
import type { AppRoute, Trip, UserProfile } from '../types/trip';

const STORAGE_KEY = 'triptales_frontend_demo_v2';

export interface DemoSessionState {
  isAuthenticated: boolean;
  activeUserId: string | null;
  savedProfiles: UserProfile[];
  isDark: boolean;
  route: AppRoute;
  selectedTripId: string | null;
  trips: Trip[];
}

function cloneSampleTrips(): Trip[] {
  return SAMPLE_TRIPS.map((trip) => ({
    ...trip,
    members: trip.members.map((m) => ({ ...m })),
    places: trip.places.map((p) => ({ ...p })),
    media: trip.media.map((med) => ({ ...med })),
    memories: trip.memories.map((mem) => ({
      ...mem,
      comments: mem.comments.map((c) => ({ ...c })),
    })),
  }));
}

function sanitizeRestoredTrips(rawTrips: unknown): Trip[] {
  if (!Array.isArray(rawTrips)) {
    return cloneSampleTrips();
  }

  const sanitized = rawTrips
    .filter(
      (item): item is Trip =>
        Boolean(
          item &&
            typeof item === 'object' &&
            typeof (item as Trip).id === 'string' &&
            typeof (item as Trip).name === 'string' &&
            typeof (item as Trip).destination === 'string'
        )
    )
    .map((trip) => ({
      ...trip,
      members: Array.isArray(trip.members) ? trip.members : [],
      places: Array.isArray(trip.places) ? trip.places : [],
      memories: Array.isArray(trip.memories) ? trip.memories : [],
      media: Array.isArray(trip.media)
        ? trip.media.filter((m) => {
            if (!m || typeof m !== 'object' || typeof m.id !== 'string') {
              return false;
            }
            // Keep items backed by IndexedDB (`localMediaKey`) or non-blob URLs
            return Boolean(
              m.localMediaKey ||
                (typeof m.url === 'string' &&
                  m.url.length > 0 &&
                  !m.url.startsWith('blob:') &&
                  !m.url.startsWith('data:'))
            );
          })
        : [],
      coverImage:
        typeof trip.coverImage === 'string' &&
        !trip.coverImage.startsWith('blob:') &&
        !trip.coverImage.startsWith('data:')
          ? trip.coverImage
          : SAMPLE_TRIPS[0].coverImage,
    }));

  return sanitized.length > 0 ? sanitized : cloneSampleTrips();
}

function serializeTripsForStorage(trips: Trip[]): Trip[] {
  return trips.map((trip) => ({
    ...trip,
    // Never write blob: or large data: URLs to localStorage
    coverImage:
      trip.coverImage.startsWith('blob:') || trip.coverImage.startsWith('data:')
        ? SAMPLE_TRIPS[0].coverImage
        : trip.coverImage,
    media: trip.media.map((m) => ({
      ...m,
      url:
        m.url.startsWith('blob:') || m.url.startsWith('data:') ? '' : m.url,
    })),
  }));
}

function sanitizeProfile(raw: unknown): UserProfile | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<UserProfile>;
  if (
    typeof candidate.id !== 'string' ||
    !candidate.id.trim() ||
    typeof candidate.displayName !== 'string' ||
    !candidate.displayName.trim() ||
    typeof candidate.email !== 'string' ||
    !candidate.email.trim()
  ) {
    return null;
  }

  return {
    id: candidate.id,
    displayName: candidate.displayName.trim(),
    email: candidate.email.trim().toLowerCase(),
    avatarInitials:
      typeof candidate.avatarInitials === 'string' &&
      candidate.avatarInitials.trim()
        ? candidate.avatarInitials.trim()
        : candidate.displayName.trim().slice(0, 2).toUpperCase(),
    avatarColor:
      typeof candidate.avatarColor === 'string' && candidate.avatarColor.trim()
        ? candidate.avatarColor.trim()
        : '#0E6B74',
    ...(typeof candidate.bio === 'string' && candidate.bio.trim()
      ? { bio: candidate.bio.trim() }
      : {}),
    ...(typeof candidate.homeCity === 'string' && candidate.homeCity.trim()
      ? { homeCity: candidate.homeCity.trim() }
      : {}),
  };
}

export function getDefaultDemoState(): DemoSessionState {
  return {
    isAuthenticated: false,
    activeUserId: null,
    savedProfiles: [],
    isDark: false,
    route: 'home',
    selectedTripId: null,
    trips: cloneSampleTrips(),
  };
}

export function resolveActiveDemoUser(
  state: DemoSessionState
): UserProfile | null {
  if (!state.isAuthenticated || !state.activeUserId) return null;
  const saved = state.savedProfiles.find((p) => p.id === state.activeUserId);
  if (saved) return saved;
  if (state.activeUserId === PREVIEW_USER.id) return { ...PREVIEW_USER };
  return null;
}

export function loadDemoState(): DemoSessionState {
  const defaults = getDefaultDemoState();
  if (typeof window === 'undefined') {
    return defaults;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<DemoSessionState>;
    if (!parsed || typeof parsed !== 'object') {
      return defaults;
    }

    const savedProfiles = Array.isArray(parsed.savedProfiles)
      ? parsed.savedProfiles
          .map((p) => sanitizeProfile(p))
          .filter((p): p is UserProfile => p !== null)
      : [];

    const activeUserId =
      typeof parsed.activeUserId === 'string' &&
      (savedProfiles.some((p) => p.id === parsed.activeUserId) ||
        parsed.activeUserId === PREVIEW_USER.id)
        ? parsed.activeUserId
        : null;

    const isAuthenticated = Boolean(parsed.isAuthenticated && activeUserId);
    const trips = sanitizeRestoredTrips(parsed.trips);
    const validRoutes: AppRoute[] = ['home', 'dashboard', 'trip', 'profile'];
    const parsedRoute = validRoutes.includes(parsed.route as AppRoute)
      ? (parsed.route as AppRoute)
      : 'home';

    const selectedTripId =
      typeof parsed.selectedTripId === 'string' &&
      trips.some((t) => t.id === parsed.selectedTripId)
        ? parsed.selectedTripId
        : null;

    let route: AppRoute = parsedRoute;
    if (!isAuthenticated) {
      route = 'home';
    } else if (parsedRoute === 'trip' && !selectedTripId) {
      route = 'dashboard';
    }

    return {
      isAuthenticated,
      activeUserId,
      savedProfiles,
      isDark: Boolean(parsed.isDark),
      route,
      selectedTripId,
      trips,
    };
  } catch {
    // Recover safely from corrupted JSON in localStorage
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
    return defaults;
  }
}

export function saveDemoState(state: DemoSessionState): void {
  if (typeof window === 'undefined') return;
  try {
    const safePayload: DemoSessionState = {
      ...state,
      trips: serializeTripsForStorage(state.trips),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safePayload));
  } catch {
    // Ignore storage quota errors in restricted/private browser contexts
  }
}

export function resetDemoTrips(): Trip[] {
  return cloneSampleTrips();
}
