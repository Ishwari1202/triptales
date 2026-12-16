import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Calendar,
  Compass,
  Heart,
  Image as ImageIcon,
  MapPin,
  Share2,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { deleteLocalMediaBlob } from '../../lib/localMediaStore';
import type {
  LinkPermission,
  MemberRole,
  PrivacyMode,
  Trip,
  TripMedia,
  TripMember,
  TripMemory,
  TripPlace,
  TripTab,
  UserProfile,
} from '../../types/trip';
import { formatDateRange, getPrivacyLabel } from '../../utils/formatters';
import { ShareTripModal } from '../trips/ShareTripModal';
import { GalleryTab } from './tabs/GalleryTab';
import { MembersTab } from './tabs/MembersTab';
import { MemoriesTab } from './tabs/MemoriesTab';
import { OverviewTab } from './tabs/OverviewTab';
import { PlacesMapTab } from './tabs/PlacesMapTab';
import { TimelineTab } from './tabs/TimelineTab';
import { TripStoryTab } from './tabs/TripStoryTab';

interface TripWorkspaceProps {
  trip: Trip;
  currentUser: UserProfile;
  workspaceError?: string | null;
  onBack: () => void;
  onUpdateTrip: (updated: Trip) => void;
  onDeleteTripRequest: (trip: Trip) => void;
}

const WORKSPACE_TABS: {
  id: TripTab;
  label: string;
  icon: typeof Compass;
}[] = [
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'timeline', label: 'Timeline', icon: Calendar },
  { id: 'memories', label: 'Memories', icon: BookOpen },
  { id: 'places', label: 'Places / Map', icon: MapPin },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'story', label: 'Trip Story', icon: Sparkles },
];

export function TripWorkspace({
  trip,
  currentUser,
  workspaceError = null,
  onBack,
  onUpdateTrip,
  onDeleteTripRequest,
}: TripWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<TripTab>('overview');
  const [isShareOpen, setIsShareOpen] = useState(false);

  const handleToggleFavouriteTrip = () => {
    onUpdateTrip({ ...trip, isFavourite: !trip.isFavourite });
  };

  const handleUpdatePrivacy = (
    privacy: PrivacyMode,
    linkPermission: LinkPermission,
    newToken?: string
  ) => {
    onUpdateTrip({
      ...trip,
      privacy,
      linkPermission,
      shareToken: newToken || trip.shareToken,
    });
  };

  const handleAddMedia = (newItems: TripMedia[]) => {
    onUpdateTrip({
      ...trip,
      media: [...newItems, ...trip.media],
    });
  };

  const handleToggleFavouriteMedia = (mediaId: string) => {
    onUpdateTrip({
      ...trip,
      media: trip.media.map((m) =>
        m.id === mediaId ? { ...m, isFavourite: !m.isFavourite } : m
      ),
    });
  };

  const handleDeleteMedia = (mediaId: string) => {
    const target = trip.media.find((m) => m.id === mediaId);
    if (target?.localMediaKey) {
      void deleteLocalMediaBlob(target.localMediaKey);
    }
    onUpdateTrip({
      ...trip,
      media: trip.media.filter((m) => m.id !== mediaId),
    });
  };

  const handleAddMemory = (memory: TripMemory) => {
    onUpdateTrip({
      ...trip,
      memories: [memory, ...trip.memories],
    });
  };

  const handleToggleLikeMemory = (memoryId: string) => {
    const nextMemories = trip.memories.map((m) => {
      if (m.id !== memoryId) return m;
      const nextLiked = !m.likedByMe;
      return {
        ...m,
        likedByMe: nextLiked,
        likes: nextLiked ? m.likes + 1 : Math.max(0, m.likes - 1),
      };
    });
    onUpdateTrip({ ...trip, memories: nextMemories });
  };

  const handleAddComment = (memoryId: string, text: string) => {
    onUpdateTrip({
      ...trip,
      memories: trip.memories.map((m) =>
        m.id === memoryId
          ? {
              ...m,
              comments: [
                ...m.comments,
                {
                  id: `c-${Date.now()}`,
                  authorName: currentUser.displayName,
                  authorInitials: currentUser.avatarInitials,
                  authorColor: currentUser.avatarColor,
                  text,
                  createdAt: 'Just now',
                },
              ],
            }
          : m
      ),
    });
  };

  const handleAddPlace = (place: TripPlace) => {
    onUpdateTrip({
      ...trip,
      places: [...trip.places, place],
    });
  };

  const handleAddMember = (member: TripMember) => {
    onUpdateTrip({
      ...trip,
      members: [...trip.members, member],
    });
  };

  const handleUpdateRole = (memberId: string, role: MemberRole) => {
    if (role === 'owner') return;
    onUpdateTrip({
      ...trip,
      members: trip.members.map((m) =>
        m.id === memberId ? { ...m, role } : m
      ),
    });
  };

  const handleUpdateStoryIntro = (storyIntro: string) => {
    onUpdateTrip({ ...trip, storyIntro });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to trips"
            className="w-10 h-10 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-white dark:bg-[#111C24] flex items-center justify-center shrink-0 hover:border-[#0E6B74] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight truncate">
              {trip.name}
            </h1>
            <p className="text-xs text-[#60717C] dark:text-[#8E9CA5] truncate mt-0.5">
              {trip.destination} · {formatDateRange(trip.startDate, trip.endDate)} ·{' '}
              {getPrivacyLabel(trip.privacy)} · Frontend demo
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleFavouriteTrip}
            aria-label={
              trip.isFavourite
                ? 'Remove trip from favourites'
                : 'Mark trip as favourite'
            }
            className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-white dark:bg-[#111C24] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 ${
                trip.isFavourite
                  ? 'fill-[#E26D5A] text-[#E26D5A]'
                  : 'text-[#60717C]'
              }`}
            />
            <span>{trip.isFavourite ? 'Favourited' : 'Favourite'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsShareOpen(true)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0E6B74] hover:bg-[#0A5259] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Share2 className="w-4 h-4" />
            <span>Share &amp; Invite</span>
          </button>

          <button
            type="button"
            onClick={() => onDeleteTripRequest(trip)}
            aria-label={trip.ownership === 'created' ? `Delete ${trip.name}` : `Remove ${trip.name}`}
            title={trip.ownership === 'created' ? 'Delete trip' : 'Remove trip'}
            className="min-h-[42px] px-3 py-2 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-white dark:bg-[#111C24] text-[#60717C] dark:text-[#98A7B0] hover:text-[#B9382C] dark:hover:text-[#F08A7E] hover:border-[#F3C8C1] dark:hover:border-[#5D2C27] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span className="hidden md:inline">
              {trip.ownership === 'created' ? 'Delete' : 'Remove'}
            </span>
          </button>
        </div>
      </div>

      {workspaceError && (
        <div
          role="alert"
          className="rounded-2xl border border-[#F3C8C1] dark:border-[#5D2C27] bg-[#FDF2F0] dark:bg-[#2F1A18] p-3.5 flex items-center gap-2.5 text-xs text-[#A33024] dark:text-[#F5A399]"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{workspaceError}</span>
        </div>
      )}

      {/* 7-Section Trip Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Trip workspace sections"
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-[#E5E2DC] dark:border-[#1E2E3A] pb-px"
      >
        {WORKSPACE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] px-4 py-2.5 text-sm font-medium inline-flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'border-[#0E6B74] text-[#0E6B74] dark:border-[#7BC4CB] dark:text-[#7BC4CB]'
                  : 'border-transparent text-[#556670] dark:text-[#98A7B0] hover:text-[#172228] dark:hover:text-[#F1EFEA]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab Panel */}
      <div className="pt-2">
        {activeTab === 'overview' && (
          <OverviewTab
            trip={trip}
            onSelectTab={setActiveTab}
            onOpenShare={() => setIsShareOpen(true)}
          />
        )}

        {activeTab === 'gallery' && (
          <GalleryTab
            trip={trip}
            currentUser={currentUser}
            onAddMedia={handleAddMedia}
            onToggleFavouriteMedia={handleToggleFavouriteMedia}
            onDeleteMedia={handleDeleteMedia}
          />
        )}

        {activeTab === 'timeline' && (
          <TimelineTab
            trip={trip}
            currentUser={currentUser}
            onAddMemory={handleAddMemory}
          />
        )}

        {activeTab === 'memories' && (
          <MemoriesTab
            trip={trip}
            currentUser={currentUser}
            onAddMemory={handleAddMemory}
            onToggleLikeMemory={handleToggleLikeMemory}
            onAddComment={handleAddComment}
          />
        )}

        {activeTab === 'places' && (
          <PlacesMapTab trip={trip} onAddPlace={handleAddPlace} />
        )}

        {activeTab === 'members' && (
          <MembersTab
            trip={trip}
            onAddMember={handleAddMember}
            onUpdateRole={handleUpdateRole}
            onOpenShare={() => setIsShareOpen(true)}
          />
        )}

        {activeTab === 'story' && (
          <TripStoryTab
            trip={trip}
            onUpdateStoryIntro={handleUpdateStoryIntro}
          />
        )}
      </div>

      <ShareTripModal
        trip={trip}
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        onUpdatePrivacy={handleUpdatePrivacy}
      />
    </div>
  );
}
