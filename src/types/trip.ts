/**
 * Core TypeScript definitions for TripTales (Frontend-Only Demo Edition).
 */

export type PrivacyMode = 'private' | 'link' | 'public';

export type LinkPermission = 'view' | 'contribute';

export type MemberRole = 'owner' | 'admin' | 'member';

export type InvitationRole = Exclude<MemberRole, 'owner'>;

export type TripTab =
  | 'overview'
  | 'gallery'
  | 'timeline'
  | 'memories'
  | 'places'
  | 'members'
  | 'story';

export type AppRoute =
  | 'home'
  | 'dashboard'
  | 'trip'
  | 'profile';

export type AuthMode = 'login' | 'signup' | 'forgot' | 'reset';

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  avatarInitials: string;
  avatarColor: string;
  bio?: string;
  homeCity?: string;
}

export interface TripMember {
  id: string;
  name: string;
  email: string;
  avatarInitials: string;
  avatarColor: string;
  role: MemberRole;
  joinedAt: string;
  contributionsCount: number;
}

export interface TripMedia {
  id: string;
  tripId: string;
  type: 'photo' | 'video';
  url: string;
  title: string;
  caption: string;
  uploadedBy: string;
  uploadedById?: string;
  uploadedAt: string; // ISO date string YYYY-MM-DD
  timeOfDay: 'morning' | 'afternoon' | 'evening';
  dayNumber: number;
  locationName?: string;
  placeId?: string;
  isFavourite: boolean;
  likes: number;
  likedByMe?: boolean;
  fileHash?: string;
  localMediaKey?: string;
  tags?: string[];
}

export interface TripComment {
  id: string;
  authorName: string;
  authorId?: string;
  authorInitials: string;
  authorColor: string;
  text: string;
  createdAt: string;
}

export interface TripMemory {
  id: string;
  tripId: string;
  title: string;
  body: string;
  category: 'story' | 'funny' | 'note' | 'milestone';
  dayNumber: number;
  timeOfDay: 'morning' | 'afternoon' | 'evening';
  dateLabel: string;
  locationName?: string;
  authorName: string;
  authorId?: string;
  authorInitials: string;
  authorColor: string;
  photoUrl?: string;
  likes: number;
  likedByMe?: boolean;
  comments: TripComment[];
}

export interface TripPlace {
  id: string;
  tripId: string;
  name: string;
  region: string;
  dayNumber: number;
  notes: string;
  /** Relative coordinates (0–100) for the Phase 1 interactive route map canvas */
  mapX: number;
  mapY: number;
  latitude?: number;
  longitude?: number;
}

export interface Trip {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  description: string;
  coverImage: string;
  privacy: PrivacyMode;
  linkPermission: LinkPermission;
  shareToken: string;
  isFavourite: boolean;
  isSample?: boolean;
  ownership: 'created' | 'joined';
  ownerId?: string;
  currentUserRole?: MemberRole;
  memberCount?: number;
  mediaCount?: number;
  members: TripMember[];
  media: TripMedia[];
  memories: TripMemory[];
  places: TripPlace[];
  storyIntro: string;
}
