import {
  ArrowRight,
  BookOpen,
  Calendar,
  Camera,
  Lock,
  MapPin,
  Users,
} from 'lucide-react';
import { HERO_IMAGE } from '../../data/sampleTrips';
import type { Trip } from '../../types/trip';
import { formatDateRange, getPrivacyLabel } from '../../utils/formatters';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { ThemeToggle } from '../common/ThemeToggle';

interface LandingPageProps {
  sampleTrips: Trip[];
  onCreateFirstTrip: () => void;
  onOpenSampleTrip: (tripId: string) => void;
  onOpenAuth: (mode?: 'login' | 'signup') => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function LandingPage({
  sampleTrips,
  onCreateFirstTrip,
  onOpenSampleTrip,
  onOpenAuth,
  isDark,
  onToggleTheme,
}: LandingPageProps) {
  return (
    <div id="top" className="min-h-screen bg-[#FAF8F5] dark:bg-[#0B1319] text-[#172228] dark:text-[#F1EFEA]">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Headline & Actions */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium tracking-wide text-[#0E6B74] dark:text-[#7BC4CB]">
              Every trip has a story · Collaborative travel journal
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.1] tracking-tight text-[#172228] dark:text-[#F1EFEA]">
              Your adventures deserve a home.
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[#4B5B65] dark:text-[#B5C1C9] max-w-xl">
              Bring every photo, video, place and memory together. Create beautiful
              shared stories with the people you travel with.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onCreateFirstTrip}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#0E6B74] hover:bg-[#0A5259] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6B74]"
              >
                <span>Create Your First Trip</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href="#how-it-works"
                className="min-h-[48px] px-6 py-3 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-white dark:bg-[#131F28] hover:border-[#0E6B74] dark:hover:border-[#53B5BE] text-[#172228] dark:text-[#F1EFEA] text-sm font-medium inline-flex items-center transition-colors whitespace-nowrap"
              >
                Explore How It Works
              </a>
            </div>
          </div>

          {/* Right Column: Dominant 16:9 Coastal Travel Visual */}
          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] sm:min-h-[380px] lg:min-h-[440px] rounded-2xl overflow-hidden border border-[#E5E2DC] dark:border-[#1E2E3A] relative">
              <ImageWithFallback
                src={HERO_IMAGE}
                alt="Friends walking along a sunlit coastal cliff trail overlooking a turquoise ocean cove at sunset"
                className="w-full h-full object-cover"
                fallbackTitle="Coastal Cliff Trail"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 bg-gradient-to-t from-black/75 via-black/35 to-transparent text-white">
                <p className="font-display text-lg font-medium">
                  Nivati Ridge Coastal Walk
                </p>
                <p className="text-xs text-white/85 mt-0.5">
                  Day 2 · Shared by 4 travelers · 52 memories preserved
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Key Capabilities Strip Below Split */}
        <div className="mt-10 pt-8 border-t border-[#E5E2DC] dark:border-[#1E2E3A] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-sm font-semibold text-[#172228] dark:text-[#F1EFEA]">
              Private by default
            </p>
            <p className="text-xs text-[#60717C] dark:text-[#9AA8B1] mt-1">
              Invite-only trip spaces with revocable sharing links and QR codes.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#172228] dark:text-[#F1EFEA]">
              Chronological timelines
            </p>
            <p className="text-xs text-[#60717C] dark:text-[#9AA8B1] mt-1">
              Morning, afternoon, and evening chapters built from your trip days.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#172228] dark:text-[#F1EFEA]">
              Shared scrapbook
            </p>
            <p className="text-xs text-[#60717C] dark:text-[#9AA8B1] mt-1">
              Pair photos with funny incidents, inside jokes, and group comments.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#172228] dark:text-[#F1EFEA]">
              Mobile-first uploads
            </p>
            <p className="text-xs text-[#60717C] dark:text-[#9AA8B1] mt-1">
              Built for adding photos straight from your phone on the road.
            </p>
          </div>
        </div>
      </section>

      {/* Feature Highlights — Asymmetric Bento Grid */}
      <section
        id="features"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#E5E2DC] dark:border-[#1E2E3A]"
      >
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
            One quiet place for everything your group captured.
          </h2>
          <p className="text-base text-[#4B5B65] dark:text-[#B5C1C9] mt-3">
            No buried group-chat folders or expired links. Every photograph, pinned cove,
            and late-night story stays organized together.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Wide Feature Card */}
          <div className="md:col-span-2 rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] overflow-hidden grid grid-cols-1 sm:grid-cols-2">
            <div className="p-6 sm:p-8 flex flex-col justify-between space-y-4">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#E6F1F2] dark:bg-[#162C33] text-[#0E6B74] dark:text-[#7BC4CB] flex items-center justify-center mb-4">
                  <Camera className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-semibold">
                  Shared Gallery & Lightbox
                </h3>
                <p className="text-sm text-[#4B5B65] dark:text-[#B5C1C9] mt-2 leading-relaxed">
                  Every friend uploads photos and videos into one clean date-grouped
                  vault. Browse full-screen, save favourites, and download originals.
                </p>
              </div>
              <p className="text-xs text-[#60717C] dark:text-[#8E9CA5]">
                Contributor credits · Duplicate hash check · Original resolution
              </p>
            </div>
            <div className="min-h-[220px]">
              <ImageWithFallback
                src="/src/assets/images/memory_coastal_cafe_1796127440975.jpg"
                alt="Travel journal, film camera, and iced coffee on a sunlit coastal terrace"
                className="w-full h-full object-cover"
                fallbackTitle="Coastal Terrace"
              />
            </div>
          </div>

          {/* Compact Feature Card */}
          <div className="rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#FBECE8] dark:bg-[#2F1D1B] text-[#E26D5A] flex items-center justify-center mb-4">
                <Calendar className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold">
                Day-by-Day Timeline
              </h3>
              <p className="text-sm text-[#4B5B65] dark:text-[#B5C1C9] mt-2 leading-relaxed">
                Automatically groups morning coffee stops, afternoon trails, and
                golden-hour photographs into readable daily chapters.
              </p>
            </div>
            <p className="text-xs text-[#60717C] dark:text-[#8E9CA5]">
              Morning · Afternoon · Evening
            </p>
          </div>

          {/* Compact Feature Card */}
          <div className="rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#E8F1ED] dark:bg-[#182B24] text-[#4D7C6B] dark:text-[#7BB8A2] flex items-center justify-center mb-4">
                <MapPin className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold">
                Places & Route Map
              </h3>
              <p className="text-sm text-[#4B5B65] dark:text-[#B5C1C9] mt-2 leading-relaxed">
                Pin every beach, mountain pass, and roadside cafe you visited, and tap
                any marker to revisit the photographs taken there.
              </p>
            </div>
            <p className="text-xs text-[#60717C] dark:text-[#8E9CA5]">
              Location pins · Photo links
            </p>
          </div>

          {/* Wide Feature Card */}
          <div className="md:col-span-2 rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] overflow-hidden grid grid-cols-1 sm:grid-cols-2">
            <div className="min-h-[220px] order-2 sm:order-1">
              <ImageWithFallback
                src="/src/assets/images/memory_bonfire_beach_1796127439269.jpg"
                alt="Friends sitting around a beach campfire at twilight"
                className="w-full h-full object-cover"
                fallbackTitle="Beach Bonfire"
              />
            </div>
            <div className="p-6 sm:p-8 flex flex-col justify-between space-y-4 order-1 sm:order-2">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FBECE8] dark:bg-[#2F1D1B] text-[#E26D5A] flex items-center justify-center mb-4">
                  <BookOpen className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-semibold">
                  Scrapbook & Trip Story
                </h3>
                <p className="text-sm text-[#4B5B65] dark:text-[#B5C1C9] mt-2 leading-relaxed">
                  Write down funny detours, react to friends’ photos, and turn your
                  trip into a magazine-style story you will actually revisit years
                  later.
                </p>
              </div>
              <p className="text-xs text-[#60717C] dark:text-[#8E9CA5]">
                Digital diary · Member comments · Editorial story view
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#E5E2DC] dark:border-[#1E2E3A]"
      >
        <div className="max-w-2xl mb-12">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
            How TripTales works
          </h2>
          <p className="text-base text-[#4B5B65] dark:text-[#B5C1C9] mt-3">
            Built so your whole travel group can collaborate in minutes without
            spreadsheets or messy cloud folders.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3 pt-4 border-t border-[#D8D3C8] dark:border-[#24343F]">
            <p className="font-mono text-xs font-medium text-[#0E6B74] dark:text-[#7BC4CB]">
              01. Create a private space
            </p>
            <h3 className="font-display text-xl font-semibold">
              Set up your trip in seconds
            </h3>
            <p className="text-sm text-[#4B5B65] dark:text-[#B5C1C9] leading-relaxed">
              Add your destination, travel dates, and cover photograph. Every new
              trip starts private by default.
            </p>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#D8D3C8] dark:border-[#24343F]">
            <p className="font-mono text-xs font-medium text-[#E26D5A]">
              02. Invite your travel crew
            </p>
            <h3 className="font-display text-xl font-semibold">
              Share a link or QR code
            </h3>
            <p className="text-sm text-[#4B5B65] dark:text-[#B5C1C9] leading-relaxed">
              Send an invite email, copy a revocable sharing link, or let friends scan
              your trip QR code right at the café table.
            </p>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#D8D3C8] dark:border-[#24343F]">
            <p className="font-mono text-xs font-medium text-[#4D7C6B] dark:text-[#7BB8A2]">
              03. Collect and relive
            </p>
            <h3 className="font-display text-xl font-semibold">
              Turn moments into a story
            </h3>
            <p className="text-sm text-[#4B5B65] dark:text-[#B5C1C9] leading-relaxed">
              Upload photos, pin visited beaches or passes, write journal notes, and
              read the whole journey as a finished Trip Story.
            </p>
          </div>
        </div>
      </section>

      {/* Sample Trip Cards (Clearly Labeled Preview) */}
      <section
        id="sample-trips"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#E5E2DC] dark:border-[#1E2E3A]"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
              Explore sample trip spaces
            </h2>
            <p className="text-base text-[#4B5B65] dark:text-[#B5C1C9] mt-2">
              Click any sample journey below to preview the full TripTales workspace.
            </p>
          </div>
          <p className="text-xs text-[#60717C] dark:text-[#8E9CA5]">
            Sample preview data · Frontend-only demo
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sampleTrips.map((trip) => {
            const mediaCount = trip.media.length;
            return (
              <button
                key={trip.id}
                type="button"
                onClick={() => onOpenSampleTrip(trip.id)}
                className="group text-left rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] overflow-hidden hover:border-[#0E6B74] dark:hover:border-[#53B5BE] transition-colors cursor-pointer flex flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6B74]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <ImageWithFallback
                    src={trip.coverImage}
                    alt={`${trip.name} cover`}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    fallbackTitle={trip.name}
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <p className="text-xs text-[#60717C] dark:text-[#8E9CA5] flex items-center gap-1.5">
                      <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{getPrivacyLabel(trip.privacy)}</span>
                      <span aria-hidden="true">·</span>
                      <span>Sample preview</span>
                    </p>
                    <h3 className="font-display text-xl font-semibold mt-1.5 text-[#172228] dark:text-[#F1EFEA]">
                      {trip.name}
                    </h3>
                    <p className="text-sm text-[#4B5B65] dark:text-[#B5C1C9] mt-1">
                      {trip.destination}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#F0EDE6] dark:border-[#1A2833] flex items-center justify-between text-xs text-[#60717C] dark:text-[#8E9CA5] tabular-nums">
                    <span>{formatDateRange(trip.startDate, trip.endDate)}</span>
                    <span className="inline-flex items-center gap-2">
                      <Users className="w-3.5 h-3.5" aria-hidden="true" />
                      {trip.members.length} · {mediaCount} items
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#0E1820]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-2 max-w-md">
              <p className="font-display text-2xl font-semibold">TripTales</p>
              <p className="text-sm text-[#4B5B65] dark:text-[#B5C1C9]">
                Every trip has a story. A calm, collaborative home for shared travel
                photographs, places, and memories.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <ThemeToggle isDark={isDark} onToggle={onToggleTheme} showLabel />
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0E6B74] hover:bg-[#0A5259] text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Create Demo Profile
              </button>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#F0EDE6] dark:border-[#1A2833] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#60717C] dark:text-[#8E9CA5]">
            <p>
              TripTales · Every trip has a story · Frontend-only demo mode
              (cloud sync &amp; collaboration require a backend)
            </p>
            <div className="flex items-center gap-5">
              <a href="#features" className="hover:text-[#172228] dark:hover:text-white">
                Features
              </a>
              <a
                href="#how-it-works"
                className="hover:text-[#172228] dark:hover:text-white"
              >
                How It Works
              </a>
              <a
                href="#sample-trips"
                className="hover:text-[#172228] dark:hover:text-white"
              >
                Samples
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
