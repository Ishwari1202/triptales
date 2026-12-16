import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Globe,
  Heart,
  Info,
  Link2,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import type { PrivacyMode, Trip, UserProfile } from '../../types/trip';
import { formatDateRange, getPrivacyLabel } from '../../utils/formatters';
import { ImageWithFallback } from '../common/ImageWithFallback';

interface DashboardViewProps {
  trips: Trip[];
  user: UserProfile;
  errorMessage?: string | null;
  onResetDemo?: () => void;
  onOpenTrip: (tripId: string) => void;
  onCreateTrip: () => void;
  onToggleFavouriteTrip: (tripId: string) => void;
  onDeleteTripRequest: (trip: Trip) => void;
  onOpenProfile: () => void;
}

type DashboardFilter = 'all' | 'created' | 'joined' | 'favourites';

export function DashboardView({
  trips,
  user,
  errorMessage = null,
  onResetDemo,
  onOpenTrip,
  onCreateTrip,
  onToggleFavouriteTrip,
  onDeleteTripRequest,
  onOpenProfile,
}: DashboardViewProps) {
  const [activeTab, setActiveTab] = useState<DashboardFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [privacyFilter, setPrivacyFilter] = useState<'all' | PrivacyMode>('all');

  const filteredTrips = useMemo(() => {
    return trips.filter((trip) => {
      if (activeTab === 'created' && trip.ownership !== 'created') return false;
      if (activeTab === 'joined' && trip.ownership !== 'joined') return false;
      if (activeTab === 'favourites' && !trip.isFavourite) return false;
      if (privacyFilter !== 'all' && trip.privacy !== privacyFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          trip.name.toLowerCase().includes(q) ||
          trip.destination.toLowerCase().includes(q) ||
          trip.description.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [trips, activeTab, privacyFilter, searchQuery]);

  const recentMemories = useMemo(() => {
    return trips
      .flatMap((trip) =>
        trip.memories.map((memory) => ({
          ...memory,
          tripName: trip.name,
        }))
      )
      .slice(0, 4);
  }, [trips]);

  const counts = useMemo(
    () => ({
      all: trips.length,
      created: trips.filter((t) => t.ownership === 'created').length,
      joined: trips.filter((t) => t.ownership === 'joined').length,
      favourites: trips.filter((t) => t.isFavourite).length,
    }),
    [trips]
  );

  const PrivacyIcon = ({ privacy }: { privacy: PrivacyMode }) => {
    if (privacy === 'private') return <Lock className="w-3.5 h-3.5" aria-hidden="true" />;
    if (privacy === 'link') return <Link2 className="w-3.5 h-3.5" aria-hidden="true" />;
    return <Globe className="w-3.5 h-3.5" aria-hidden="true" />;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E2DC] dark:border-[#1E2E3A]">
        <div>
          <p className="text-xs font-medium text-[#0E6B74] dark:text-[#7BC4CB]">
            {user.displayName} · {user.email}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight mt-1">
            My Travel Memories
          </h1>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenProfile}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-white dark:bg-[#111C24] text-sm font-medium hover:border-[#0E6B74] transition-colors cursor-pointer whitespace-nowrap"
          >
            Profile
          </button>
          <button
            type="button"
            onClick={onCreateTrip}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0E6B74] hover:bg-[#0A5259] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Create New Trip</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs + Search + Privacy Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Trip categories"
          className="flex items-center gap-1 p-1 rounded-xl bg-[#EFECE5] dark:bg-[#131F28] overflow-x-auto no-scrollbar"
        >
          {(
            [
              { id: 'all', label: `All Trips (${counts.all})` },
              { id: 'created', label: `My Trips (${counts.created})` },
              { id: 'joined', label: `Trips I've Joined (${counts.joined})` },
              { id: 'favourites', label: `Favourite Trips (${counts.favourites})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-[#1D2D38] text-[#172228] dark:text-[#F1EFEA] shadow-xs'
                  : 'text-[#556670] dark:text-[#98A7B0] hover:text-[#172228] dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="w-4 h-4 text-[#60717C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search trip or destination..."
              aria-label="Search trips"
              className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-white dark:bg-[#111C24] text-sm focus:outline-none focus:border-[#0E6B74]"
            />
          </div>

          <select
            aria-label="Filter by privacy status"
            value={privacyFilter}
            onChange={(e) => setPrivacyFilter(e.target.value as 'all' | PrivacyMode)}
            className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-white dark:bg-[#111C24] text-sm focus:outline-none focus:border-[#0E6B74] cursor-pointer"
          >
            <option value="all">All privacy levels</option>
            <option value="private">Private only</option>
            <option value="link">Anyone with link</option>
            <option value="public">Public trips</option>
          </select>
        </div>
      </div>

      {/* Frontend-Only Demo Mode Notice */}
      <div
        role="status"
        className="rounded-2xl border border-[#DCE6E7] dark:border-[#213742] bg-[#F4F7F7] dark:bg-[#15242B] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#354650] dark:text-[#B5C1C9]"
      >
        <div className="flex items-start gap-3">
          <Info
            className="w-4 h-4 text-[#0E6B74] dark:text-[#7BC4CB] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-semibold text-[#172228] dark:text-[#F1EFEA]">
              Frontend-only demo mode
            </p>
            <p className="leading-relaxed">
              Changes to trips, memories, and favourites stay in this browser
              only. Real accounts, cloud uploads, and cross-user sharing require
              a backend.
            </p>
          </div>
        </div>
        {onResetDemo && (
          <button
            type="button"
            onClick={onResetDemo}
            className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[#C6D8DA] dark:border-[#2A4552] bg-white/80 dark:bg-[#111C24] font-medium inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto shrink-0 hover:border-[#0E6B74]"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </button>
        )}
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-2xl border border-[#F3C8C1] dark:border-[#5D2C27] bg-[#FDF2F0] dark:bg-[#2F1A18] p-4 flex items-start gap-2.5 text-xs text-[#A33024] dark:text-[#F5A399]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Trips Grid */}
      {filteredTrips.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8D3C8] dark:border-[#263845] bg-white/60 dark:bg-[#111C24]/60 p-10 text-center space-y-4">
          <p className="font-display text-xl font-semibold">
            {trips.length === 0
              ? 'No saved trips yet'
              : 'No matching trips found'}
          </p>
          <p className="text-sm text-[#60717C] dark:text-[#8E9CA5] max-w-md mx-auto">
            {trips.length === 0
              ? 'Create your first private trip space to start saving memories, places, and travel notes with friends.'
              : 'Try clearing your search or create a brand new shared trip space for your next adventure.'}
          </p>
          <div className="flex items-center justify-center gap-3 pt-1">
            {trips.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('all');
                  setSearchQuery('');
                  setPrivacyFilter('all');
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-[#D8D3C8] dark:border-[#263845] text-sm font-medium cursor-pointer"
              >
                Reset filters
              </button>
            )}
            <button
              type="button"
              onClick={onCreateTrip}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0E6B74] text-white text-sm font-medium cursor-pointer"
            >
              Create New Trip
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredTrips.map((trip) => {
            const mediaCount = trip.mediaCount ?? trip.media.length;
            const memberCount = trip.memberCount ?? trip.members.length;
            return (
              <article
                key={trip.id}
                className="rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] overflow-hidden flex flex-col hover:border-[#0E6B74] dark:hover:border-[#53B5BE] transition-colors"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => onOpenTrip(trip.id)}
                    className="w-full h-full block cursor-pointer"
                    aria-label={`Open ${trip.name}`}
                  >
                    <ImageWithFallback
                      src={trip.coverImage}
                      alt={`${trip.name} cover`}
                      className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                      fallbackTitle={trip.name}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavouriteTrip(trip.id)}
                    aria-label={
                      trip.isFavourite
                        ? `Remove ${trip.name} from favourites`
                        : `Add ${trip.name} to favourites`
                    }
                    className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 dark:bg-[#111C24]/90 backdrop-blur-sm flex items-center justify-center shadow-xs hover:scale-105 transition-transform cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        trip.isFavourite
                          ? 'fill-[#E26D5A] text-[#E26D5A]'
                          : 'text-[#354650] dark:text-[#C9D3D9]'
                      }`}
                    />
                  </button>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <button
                    type="button"
                    onClick={() => onOpenTrip(trip.id)}
                    className="text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-1.5 text-xs text-[#60717C] dark:text-[#8E9CA5]">
                      <PrivacyIcon privacy={trip.privacy} />
                      <span>{getPrivacyLabel(trip.privacy)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{trip.isSample ? 'Sample trip' : 'Browser demo'}</span>
                    </div>

                    <h2 className="font-display text-xl font-semibold mt-1.5 group-hover:text-[#0E6B74] dark:group-hover:text-[#7BC4CB] transition-colors">
                      {trip.name}
                    </h2>
                    <p className="text-sm text-[#4B5B65] dark:text-[#B5C1C9] mt-0.5">
                      {trip.destination}
                    </p>
                  </button>

                  <div className="pt-3 border-t border-[#F0EDE6] dark:border-[#1A2833] flex items-center justify-between gap-2 text-xs text-[#60717C] dark:text-[#8E9CA5] tabular-nums">
                    <span className="truncate">{formatDateRange(trip.startDate, trip.endDate)}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" aria-hidden="true" />
                        {memberCount} · {mediaCount}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteTripRequest(trip)}
                        aria-label={`Delete ${trip.name}`}
                        title={trip.ownership === 'created' ? 'Delete trip' : 'Remove trip'}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#60717C] dark:text-[#8E9CA5] hover:text-[#B9382C] dark:hover:text-[#F08A7E] hover:bg-[#FDF2F0] dark:hover:bg-[#2F1A18] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Recent Memories Section */}
      <section className="pt-6 border-t border-[#E5E2DC] dark:border-[#1E2E3A]">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-display text-2xl font-semibold">Recent Memories</h2>
            <p className="text-sm text-[#60717C] dark:text-[#8E9CA5] mt-0.5">
              Latest written notes and stories across your trips
            </p>
          </div>
        </div>

        {recentMemories.length === 0 ? (
          <p className="text-sm text-[#60717C] dark:text-[#8E9CA5] rounded-2xl border border-dashed border-[#D8D3C8] dark:border-[#263845] bg-white/50 dark:bg-[#111C24]/50 p-6 text-center">
            No written memories yet. Open a trip and add your first story or travel note.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recentMemories.map((mem) => (
              <button
                key={mem.id}
                type="button"
                onClick={() => onOpenTrip(mem.tripId)}
                className="text-left p-5 rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] hover:border-[#0E6B74] transition-colors flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div>
                  <p className="text-xs text-[#60717C] dark:text-[#8E9CA5]">
                    {mem.tripName} · Day {mem.dayNumber} · {mem.dateLabel}
                  </p>
                  <h3 className="font-display text-lg font-semibold mt-1">
                    {mem.title}
                  </h3>
                  <p className="text-sm text-[#4B5B65] dark:text-[#B5C1C9] mt-1.5 line-clamp-2">
                    {mem.body}
                  </p>
                </div>
                <p className="text-xs font-medium text-[#0E6B74] dark:text-[#7BC4CB]">
                  By {mem.authorName} · {mem.comments.length} comments
                </p>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
