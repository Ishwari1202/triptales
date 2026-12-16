/**
 * TripTales — Main frontend-only application router & browser demo auth orchestrator.
 */

import { useEffect, useRef, useState } from 'react';
import { AuthModal } from './components/auth/AuthModal';
import { DashboardView } from './components/dashboard/DashboardView';
import { ProfileView } from './components/dashboard/ProfileView';
import { LandingPage } from './components/home/LandingPage';
import { AppShell } from './components/layout/AppShell';
import { TopNav } from './components/layout/TopNav';
import {
  CreateTripModal,
  type CreateTripSubmitPayload,
} from './components/trips/CreateTripModal';
import { DeleteTripModal } from './components/trips/DeleteTripModal';
import { TripWorkspace } from './components/workspace/TripWorkspace';
import { SAMPLE_TRIPS } from './data/sampleTrips';
import {
  loadDemoState,
  resetDemoTrips,
  resolveActiveDemoUser,
  saveDemoState,
  type DemoSessionState,
} from './lib/demoStorage';
import {
  clearAllLocalMediaBlobs,
  deleteLocalMediaBlob,
  getLocalMediaBlob,
} from './lib/localMediaStore';
import type { AppRoute, AuthMode, Trip, UserProfile } from './types/trip';

export default function App() {
  const [initialState] = useState<DemoSessionState>(() => loadDemoState());

  const [isDark, setIsDark] = useState(initialState.isDark);
  const [isAuthenticated, setIsAuthenticated] = useState(
    initialState.isAuthenticated
  );
  const [savedProfiles, setSavedProfiles] = useState<UserProfile[]>(
    initialState.savedProfiles
  );
  const [activeUserId, setActiveUserId] = useState<string | null>(
    initialState.activeUserId
  );
  const [route, setRoute] = useState<AppRoute>(initialState.route);
  const [trips, setTrips] = useState<Trip[]>(initialState.trips);
  const [selectedTripId, setSelectedTripId] = useState<string | null>(
    initialState.selectedTripId
  );

  const [inviteNotice, setInviteNotice] = useState<string | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [isCreateTripOpen, setIsCreateTripOpen] = useState(false);
  const [tripToDelete, setTripToDelete] = useState<Trip | null>(null);

  const pendingTripIdRef = useRef<string | null>(null);
  const stayOnHomeRef = useRef(false);

  const currentUser = resolveActiveDemoUser({
    isAuthenticated,
    activeUserId,
    savedProfiles,
    isDark,
    route,
    selectedTripId,
    trips,
  });

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // Persist frontend demo profiles, auth state, and trips to localStorage
  useEffect(() => {
    saveDemoState({
      isAuthenticated,
      activeUserId,
      savedProfiles,
      isDark,
      route,
      selectedTripId,
      trips,
    });
  }, [
    isAuthenticated,
    activeUserId,
    savedProfiles,
    isDark,
    route,
    selectedTripId,
    trips,
  ]);

  // Rehydrate locally uploaded IndexedDB photos/videos after browser refresh
  useEffect(() => {
    let cancelled = false;
    const itemsToHydrate = trips.flatMap((trip) =>
      trip.media
        .filter((m) => m.localMediaKey && !m.url)
        .map((m) => ({ tripId: trip.id, mediaId: m.id, key: m.localMediaKey! }))
    );

    if (itemsToHydrate.length === 0) return;

    void Promise.all(
      itemsToHydrate.map(async (entry) => {
        const blob = await getLocalMediaBlob(entry.key);
        return blob
          ? { ...entry, url: URL.createObjectURL(blob) }
          : { ...entry, url: '' };
      })
    ).then((resolved) => {
      if (cancelled) return;
      const urlMap = new Map(
        resolved.filter((r) => r.url).map((r) => [r.mediaId, r.url])
      );
      if (urlMap.size === 0) return;
      setTrips((prev) =>
        prev.map((trip) => ({
          ...trip,
          media: trip.media.map((m) => {
            const hydratedUrl = urlMap.get(m.id);
            return hydratedUrl ? { ...m, url: hydratedUrl } : m;
          }),
        }))
      );
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Handle ?invite=<token> URLs honestly in frontend-only mode
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const inviteToken = params.get('invite')?.trim();
    if (inviteToken) {
      setInviteNotice(
        'Invitation links cannot sync across devices or users in frontend-only mode. Sign into a demo profile to explore local demo trips.'
      );
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const isSignedIn = currentUser !== null;
  const activeTrip = trips.find((t) => t.id === selectedTripId) ?? null;

  const samplePreviewTrips =
    trips.filter((t) => t.isSample).length > 0
      ? trips.filter((t) => t.isSample)
      : SAMPLE_TRIPS;

  const handleOpenAuth = (mode: AuthMode = 'login') => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  const finishDemoLogin = (profile: UserProfile) => {
    stayOnHomeRef.current = false;
    setActiveUserId(profile.id);
    setIsAuthenticated(true);
    setIsAuthOpen(false);

    const pendingTripId = pendingTripIdRef.current;
    if (pendingTripId) {
      pendingTripIdRef.current = null;
      setSelectedTripId(pendingTripId);
      setRoute('trip');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setRoute('dashboard');
  };

  const handleCreateProfile = (newProfile: UserProfile) => {
    setSavedProfiles((prev) => [newProfile, ...prev]);
    finishDemoLogin(newProfile);
  };

  const handleLoginProfile = (profile: UserProfile) => {
    setSavedProfiles((prev) => {
      const exists = prev.some((p) => p.id === profile.id);
      return exists ? prev : prev;
    });
    finishDemoLogin(profile);
  };

  const handleSignOut = () => {
    stayOnHomeRef.current = false;
    pendingTripIdRef.current = null;
    setIsAuthenticated(false);
    setActiveUserId(null);
    setSelectedTripId(null);
    setIsCreateTripOpen(false);
    setTripToDelete(null);
    setRoute('home');
  };

  const handleOpenTrip = (tripId: string) => {
    if (!currentUser) {
      pendingTripIdRef.current = tripId;
      handleOpenAuth('login');
      return;
    }

    setSelectedTripId(tripId);
    setRoute('trip');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateTrip = (payload: CreateTripSubmitPayload) => {
    if (!currentUser) {
      handleOpenAuth('login');
      return;
    }

    const newTripId = `demo-trip-${Date.now()}`;
    const invitedMembers = payload.invitedEmails.map((email, idx) => ({
      id: `mem-${Date.now()}-${idx}`,
      name: email.split('@')[0] || 'Friend',
      email,
      avatarInitials: (email.slice(0, 2) || 'FR').toUpperCase(),
      avatarColor: '#4D7C6B',
      role: 'member' as const,
      joinedAt: 'Demo invite',
      contributionsCount: 0,
    }));

    const newTrip: Trip = {
      id: newTripId,
      name: payload.name,
      destination: payload.destination,
      startDate: payload.startDate,
      endDate: payload.endDate,
      description: payload.description,
      coverImage: payload.coverImageUrl,
      privacy: payload.privacy,
      linkPermission: payload.linkPermission,
      shareToken: payload.rawShareToken,
      isFavourite: false,
      isSample: false,
      ownership: 'created',
      ownerId: currentUser.id,
      currentUserRole: 'owner',
      members: [
        {
          id: currentUser.id,
          name: currentUser.displayName,
          email: currentUser.email,
          avatarInitials: currentUser.avatarInitials,
          avatarColor: currentUser.avatarColor,
          role: 'owner',
          joinedAt: new Date().toISOString().slice(0, 10),
          contributionsCount: 0,
        },
        ...invitedMembers,
      ],
      media: [],
      memories: [],
      places: [],
      storyIntro: payload.storyIntro,
    };

    setTrips((prev) => [newTrip, ...prev]);
    setSelectedTripId(newTripId);
    setRoute('trip');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateTrip = (updated: Trip) => {
    setTrips((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const handleToggleFavouriteTrip = (tripId: string) => {
    setTrips((prev) =>
      prev.map((t) =>
        t.id === tripId ? { ...t, isFavourite: !t.isFavourite } : t
      )
    );
  };

  const handleConfirmDeleteTrip = (tripId: string) => {
    const deleted = trips.find((t) => t.id === tripId);
    if (deleted) {
      for (const m of deleted.media) {
        if (m.localMediaKey) {
          void deleteLocalMediaBlob(m.localMediaKey);
        }
      }
    }
    setTrips((prev) => prev.filter((t) => t.id !== tripId));
    if (selectedTripId === tripId) {
      setSelectedTripId(null);
      setRoute('dashboard');
    }
    setTripToDelete(null);
  };

  const handleResetDemo = () => {
    void clearAllLocalMediaBlobs();
    const restored = resetDemoTrips();
    setTrips(restored);
    setInviteNotice(null);
    if (selectedTripId && !restored.some((t) => t.id === selectedTripId)) {
      setSelectedTripId(null);
      setRoute('dashboard');
    }
  };

  const handleUpdateUser = (updated: UserProfile) => {
    setSavedProfiles((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      if (exists) {
        return prev.map((p) => (p.id === updated.id ? updated : p));
      }
      // If user edited the built-in sample traveler profile, persist it as a saved local profile
      const customizedId = `demo-user-${Date.now()}`;
      const persisted: UserProfile = { ...updated, id: customizedId };
      setActiveUserId(customizedId);
      return [persisted, ...prev];
    });
  };

  // Public Homepage Route (when user is on 'home' or logged out)
  if (route === 'home' || !currentUser) {
    return (
      <>
        <TopNav
          isSignedIn={isSignedIn}
          onOpenAuth={() => handleOpenAuth('login')}
          onEnterPreviewDashboard={() => {
            if (isSignedIn) {
              stayOnHomeRef.current = false;
              setRoute('dashboard');
            } else {
              handleOpenAuth('login');
            }
          }}
        />

        <LandingPage
          sampleTrips={samplePreviewTrips}
          onCreateFirstTrip={() => {
            if (isSignedIn) {
              setIsCreateTripOpen(true);
            } else {
              handleOpenAuth('signup');
            }
          }}
          onOpenSampleTrip={(tripId) => handleOpenTrip(tripId)}
          onOpenAuth={(mode) => handleOpenAuth(mode || 'login')}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
        />

        <AuthModal
          isOpen={isAuthOpen}
          initialMode={authMode}
          savedProfiles={savedProfiles}
          onClose={() => {
            pendingTripIdRef.current = null;
            setIsAuthOpen(false);
          }}
          onLoginProfile={handleLoginProfile}
          onCreateProfile={handleCreateProfile}
        />

        {currentUser && (
          <CreateTripModal
            isOpen={isCreateTripOpen}
            onClose={() => setIsCreateTripOpen(false)}
            user={currentUser}
            onCreateTrip={handleCreateTrip}
          />
        )}
      </>
    );
  }

  // Authenticated Demo App Shell (Dashboard, Trip Workspace, Profile)
  const resolvedRoute: AppRoute =
    route === 'trip' && !activeTrip ? 'dashboard' : route;

  return (
    <AppShell
      route={resolvedRoute}
      onNavigate={(nextRoute) => {
        if (nextRoute !== 'trip') setSelectedTripId(null);
        stayOnHomeRef.current = nextRoute === 'home';
        setRoute(nextRoute);
      }}
      onCreateTrip={() => setIsCreateTripOpen(true)}
      onSignOut={handleSignOut}
      user={currentUser}
      isDark={isDark}
      onToggleTheme={() => setIsDark((prev) => !prev)}
    >
      {resolvedRoute === 'dashboard' && (
        <DashboardView
          trips={trips}
          user={currentUser}
          errorMessage={inviteNotice}
          onResetDemo={handleResetDemo}
          onOpenTrip={handleOpenTrip}
          onCreateTrip={() => setIsCreateTripOpen(true)}
          onToggleFavouriteTrip={handleToggleFavouriteTrip}
          onDeleteTripRequest={setTripToDelete}
          onOpenProfile={() => setRoute('profile')}
        />
      )}

      {resolvedRoute === 'profile' && (
        <ProfileView
          user={currentUser}
          onUpdateUser={handleUpdateUser}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
        />
      )}

      {resolvedRoute === 'trip' && activeTrip && (
        <TripWorkspace
          key={activeTrip.id}
          trip={activeTrip}
          currentUser={currentUser}
          onBack={() => {
            setSelectedTripId(null);
            setRoute('dashboard');
          }}
          onUpdateTrip={handleUpdateTrip}
          onDeleteTripRequest={setTripToDelete}
        />
      )}

      <CreateTripModal
        isOpen={isCreateTripOpen}
        onClose={() => setIsCreateTripOpen(false)}
        user={currentUser}
        onCreateTrip={handleCreateTrip}
      />

      <DeleteTripModal
        trip={tripToDelete}
        onClose={() => setTripToDelete(null)}
        onConfirmDelete={handleConfirmDeleteTrip}
      />
    </AppShell>
  );
}
