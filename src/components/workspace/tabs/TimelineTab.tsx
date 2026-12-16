import { useMemo, useState, type FormEvent } from 'react';
import { Calendar, Plus } from 'lucide-react';
import type { Trip, TripMemory, UserProfile } from '../../../types/trip';
import { getTripDurationDays } from '../../../utils/formatters';
import { ImageWithFallback } from '../../common/ImageWithFallback';

interface TimelineTabProps {
  trip: Trip;
  currentUser: UserProfile;
  onAddMemory: (memory: TripMemory) => void;
}

const TIME_SLOTS: { id: 'morning' | 'afternoon' | 'evening'; label: string }[] = [
  { id: 'morning', label: 'Morning' },
  { id: 'afternoon', label: 'Afternoon' },
  { id: 'evening', label: 'Evening' },
];

export function TimelineTab({
  trip,
  currentUser,
  onAddMemory,
}: TimelineTabProps) {
  const totalDays = Math.max(
    getTripDurationDays(trip.startDate, trip.endDate),
    ...trip.media.map((m) => m.dayNumber),
    ...trip.memories.map((m) => m.dayNumber),
    1
  );

  const [showAddForm, setShowAddForm] = useState(false);
  const [dayNumber, setDayNumber] = useState(1);
  const [timeOfDay, setTimeOfDay] = useState<'morning' | 'afternoon' | 'evening'>('morning');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const days = useMemo(
    () => Array.from({ length: totalDays }, (_, i) => i + 1),
    [totalDays]
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;

    const newMemory: TripMemory = {
      id: `mem-${Date.now()}`,
      tripId: trip.id,
      title: title.trim(),
      body: body.trim(),
      category: 'note',
      dayNumber,
      timeOfDay,
      dateLabel: `Day ${dayNumber}`,
      authorName: currentUser.displayName,
      authorInitials: currentUser.avatarInitials,
      authorColor: currentUser.avatarColor,
      likes: 0,
      comments: [],
    };
    onAddMemory(newMemory);
    setTitle('');
    setBody('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl font-semibold">
            Chronological Timeline
          </h3>
          <p className="text-sm text-[#60717C] dark:text-[#8E9CA5] mt-0.5">
            Morning, afternoon, and evening chapters organized day by day.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0E6B74] hover:bg-[#0A5259] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add Timeline Note</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Trip Day</label>
              <select
                value={dayNumber}
                onChange={(e) => setDayNumber(Number(e.target.value))}
                className="w-full min-h-[40px] px-3 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm"
              >
                {days.map((d) => (
                  <option key={d} value={d}>
                    Day {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Time of Day</label>
              <select
                value={timeOfDay}
                onChange={(e) =>
                  setTimeOfDay(
                    e.target.value as 'morning' | 'afternoon' | 'evening'
                  )
                }
                className="w-full min-h-[40px] px-3 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm"
              >
                <option value="morning">Morning</option>
                <option value="afternoon">Afternoon</option>
                <option value="evening">Evening</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Event Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Cliffside chai stop"
                className="w-full min-h-[40px] px-3 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm"
              />
            </div>
          </div>
          <textarea
            rows={2}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write what happened during this part of the day..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0E6B74] text-white text-xs font-medium cursor-pointer"
            >
              Save to Timeline
            </button>
          </div>
        </form>
      )}

      {/* Day Chapters */}
      <div className="space-y-10">
        {days.map((day) => {
          const dayMedia = trip.media.filter((m) => m.dayNumber === day);
          const dayMemories = trip.memories.filter((m) => m.dayNumber === day);
          const hasContent = dayMedia.length > 0 || dayMemories.length > 0;

          return (
            <section
              key={day}
              className="rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-[#F0EDE6] dark:border-[#1A2833] pb-4">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-[#0E6B74] dark:text-[#7BC4CB]" />
                  <h4 className="font-display text-2xl font-semibold tabular-nums">
                    Day {day} — {trip.name}
                  </h4>
                </div>
                <span className="text-xs text-[#60717C] dark:text-[#8E9CA5] tabular-nums">
                  {dayMedia.length} media · {dayMemories.length} notes
                </span>
              </div>

              {!hasContent ? (
                <p className="text-sm text-[#60717C] dark:text-[#8E9CA5]">
                  No moments logged for Day {day} yet. Add a timeline note or
                  upload photographs from this day.
                </p>
              ) : (
                <div className="space-y-6">
                  {TIME_SLOTS.map((slot) => {
                    const slotMedia = dayMedia.filter(
                      (m) => m.timeOfDay === slot.id
                    );
                    const slotMemories = dayMemories.filter(
                      (m) => m.timeOfDay === slot.id
                    );
                    if (slotMedia.length === 0 && slotMemories.length === 0) {
                      return null;
                    }
                    return (
                      <div key={slot.id} className="space-y-3">
                        <h5 className="text-xs font-semibold tracking-wide text-[#0E6B74] dark:text-[#7BC4CB]">
                          {slot.label}
                        </h5>

                        {slotMemories.map((mem) => (
                          <div
                            key={mem.id}
                            className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1820] border border-[#E5E2DC] dark:border-[#1E2E3A]"
                          >
                            <p className="font-display text-lg font-medium">
                              {mem.title}
                            </p>
                            <p className="text-sm text-[#4B5B65] dark:text-[#B5C1C9] mt-1 leading-relaxed">
                              {mem.body}
                            </p>
                            <p className="text-xs text-[#60717C] dark:text-[#8E9CA5] mt-2">
                              Written by {mem.authorName}
                              {mem.locationName ? ` · ${mem.locationName}` : ''}
                            </p>
                          </div>
                        ))}

                        {slotMedia.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {slotMedia.map((item) => (
                              <div
                                key={item.id}
                                className="rounded-xl overflow-hidden border border-[#E5E2DC] dark:border-[#1E2E3A]"
                              >
                                <div className="aspect-[4/3]">
                                  <ImageWithFallback
                                    src={item.url}
                                    alt={item.title}
                                    className="w-full h-full object-cover"
                                    fallbackTitle={item.title}
                                  />
                                </div>
                                <div className="p-3 bg-[#FAF8F5] dark:bg-[#0E1820]">
                                  <p className="text-xs font-medium">
                                    {item.title}
                                  </p>
                                  <p className="text-[11px] text-[#60717C] dark:text-[#8E9CA5] mt-0.5">
                                    {item.locationName || item.uploadedBy}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
