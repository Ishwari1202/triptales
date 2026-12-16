import { Camera, Film, MapPin, Shield, Users } from 'lucide-react';
import type { Trip, TripTab } from '../../../types/trip';
import {
  formatDateRange,
  getPrivacyLabel,
  getTripDurationDays,
} from '../../../utils/formatters';
import { ImageWithFallback } from '../../common/ImageWithFallback';

interface OverviewTabProps {
  trip: Trip;
  onSelectTab: (tab: TripTab) => void;
  onOpenShare: () => void;
}

export function OverviewTab({
  trip,
  onSelectTab,
  onOpenShare,
}: OverviewTabProps) {
  const photoCount = trip.media.filter((m) => m.type === 'photo').length;
  const videoCount = trip.media.filter((m) => m.type === 'video').length;
  const daysCount = getTripDurationDays(trip.startDate, trip.endDate);
  const recentUploads = trip.media.slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Hero Cover + Description */}
      <div className="rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 min-h-[260px] sm:min-h-[340px]">
          <ImageWithFallback
            src={trip.coverImage}
            alt={`${trip.name} cover photograph`}
            className="w-full h-full object-cover"
            fallbackTitle={trip.name}
          />
        </div>

        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#0E6B74] dark:text-[#7BC4CB]">
              {getPrivacyLabel(trip.privacy)} · {formatDateRange(trip.startDate, trip.endDate)}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
              {trip.name}
            </h2>
            <p className="text-sm font-medium text-[#4B5B65] dark:text-[#B5C1C9]">
              {trip.destination}
            </p>
            <p className="text-sm leading-relaxed text-[#4B5B65] dark:text-[#B5C1C9] pt-1">
              {trip.description}
            </p>
          </div>

          {/* Member Avatars & Privacy Trigger */}
          <div className="pt-4 border-t border-[#F0EDE6] dark:border-[#1A2833] flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onSelectTab('members')}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="flex -space-x-2">
                {trip.members.slice(0, 5).map((member) => (
                  <div
                    key={member.id}
                    title={member.name}
                    className="w-9 h-9 rounded-full ring-2 ring-white dark:ring-[#111C24] flex items-center justify-center text-white text-xs font-semibold"
                    style={{ backgroundColor: member.avatarColor }}
                  >
                    {member.avatarInitials}
                  </div>
                ))}
              </div>
              <span className="text-xs font-medium text-[#4B5B65] dark:text-[#B5C1C9] group-hover:text-[#0E6B74]">
                {trip.members.length} travelers
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenShare}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[#0E6B74] cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-[#0E6B74] dark:text-[#7BC4CB]" />
              <span>Privacy &amp; Invite</span>
            </button>
          </div>
        </div>
      </div>

      {/* Trip Statistics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onSelectTab('gallery')}
          className="text-left p-5 rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] hover:border-[#0E6B74] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#60717C] dark:text-[#8E9CA5]">
            <span className="text-xs font-medium">Total Photos</span>
            <Camera className="w-4 h-4 text-[#0E6B74] dark:text-[#7BC4CB]" />
          </div>
          <p className="font-display text-3xl font-semibold mt-2 tabular-nums">
            {photoCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('gallery')}
          className="text-left p-5 rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] hover:border-[#0E6B74] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#60717C] dark:text-[#8E9CA5]">
            <span className="text-xs font-medium">Total Videos</span>
            <Film className="w-4 h-4 text-[#E26D5A]" />
          </div>
          <p className="font-display text-3xl font-semibold mt-2 tabular-nums">
            {videoCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('places')}
          className="text-left p-5 rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] hover:border-[#0E6B74] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#60717C] dark:text-[#8E9CA5]">
            <span className="text-xs font-medium">Visited Places</span>
            <MapPin className="w-4 h-4 text-[#4D7C6B] dark:text-[#7BB8A2]" />
          </div>
          <p className="font-display text-3xl font-semibold mt-2 tabular-nums">
            {trip.places.length}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('timeline')}
          className="text-left p-5 rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] hover:border-[#0E6B74] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#60717C] dark:text-[#8E9CA5]">
            <span className="text-xs font-medium">Trip Days</span>
            <Users className="w-4 h-4 text-[#0E6B74] dark:text-[#7BC4CB]" />
          </div>
          <p className="font-display text-3xl font-semibold mt-2 tabular-nums">
            {daysCount}
          </p>
        </button>
      </div>

      {/* Recent Uploads */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-semibold">Recent Uploads</h3>
          <button
            type="button"
            onClick={() => onSelectTab('gallery')}
            className="text-xs font-medium text-[#0E6B74] dark:text-[#7BC4CB] hover:underline cursor-pointer"
          >
            Open Shared Gallery
          </button>
        </div>

        {recentUploads.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8D3C8] dark:border-[#263845] p-8 text-center space-y-3">
            <p className="text-sm text-[#60717C] dark:text-[#8E9CA5]">
              No photographs or videos have been added to this trip yet.
            </p>
            <button
              type="button"
              onClick={() => onSelectTab('gallery')}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0E6B74] text-white text-xs font-medium cursor-pointer"
            >
              Add First Upload
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {recentUploads.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab('gallery')}
                className="group text-left rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] overflow-hidden cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <ImageWithFallback
                    src={item.url}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    fallbackTitle={item.title}
                  />
                </div>
                <div className="p-3">
                  <p className="text-xs font-medium truncate">{item.title}</p>
                  <p className="text-[11px] text-[#60717C] dark:text-[#8E9CA5] mt-0.5 truncate">
                    {item.uploadedBy} · Day {item.dayNumber}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
