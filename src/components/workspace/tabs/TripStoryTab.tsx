import { useState } from 'react';
import { BookOpen, Edit3, Info, Sparkles } from 'lucide-react';
import type { Trip } from '../../../types/trip';
import { formatDateRange } from '../../../utils/formatters';
import { ImageWithFallback } from '../../common/ImageWithFallback';

interface TripStoryTabProps {
  trip: Trip;
  onUpdateStoryIntro: (intro: string) => void;
}

export function TripStoryTab({ trip, onUpdateStoryIntro }: TripStoryTabProps) {
  const [isEditingIntro, setIsEditingIntro] = useState(false);
  const [draftIntro, setDraftIntro] = useState(trip.storyIntro);
  const [showAiNotice, setShowAiNotice] = useState(false);

  const handleSaveIntro = () => {
    onUpdateStoryIntro(draftIntro.trim() || trip.storyIntro);
    setIsEditingIntro(false);
  };

  return (
    <div className="space-y-8">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl font-semibold">
            Magazine Story Edition
          </h3>
          <p className="text-sm text-[#60717C] dark:text-[#8E9CA5] mt-0.5">
            Your trip’s photographs, places, and written memories arranged as a
            travel journal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsEditingIntro((prev) => !prev)}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-white dark:bg-[#111C24] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isEditingIntro ? 'Close Editor' : 'Edit Story Intro'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAiNotice((prev) => !prev)}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#E26D5A] hover:bg-[#CC5B48] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Create My Trip Story</span>
          </button>
        </div>
      </div>

      {showAiNotice && (
        <div className="rounded-2xl border border-[#DCE6E7] dark:border-[#213742] bg-[#F4F7F7] dark:bg-[#15242B] p-4 flex items-start gap-3 text-xs text-[#354650] dark:text-[#B5C1C9]">
          <Info className="w-4 h-4 text-[#0E6B74] dark:text-[#7BC4CB] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-[#172228] dark:text-[#F1EFEA]">
              AI Story Generation Unavailable in Frontend-Only Mode
            </p>
            <p className="leading-relaxed">
              Automated AI story drafting requires a server-side API backend and
              is unavailable in this static deployment. You can edit the opening
              narrative directly using “Edit Story Intro”.
            </p>
          </div>
        </div>
      )}

      {isEditingIntro && (
        <div className="rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] p-5 space-y-3">
          <label className="block text-xs font-medium">
            Opening Narrative
          </label>
          <textarea
            rows={3}
            value={draftIntro}
            onChange={(e) => setDraftIntro(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditingIntro(false)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveIntro}
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0E6B74] text-white text-xs font-medium cursor-pointer"
            >
              Save Opening
            </button>
          </div>
        </div>
      )}

      {/* Editorial Magazine Article */}
      <article className="max-w-4xl mx-auto rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] overflow-hidden">
        <div className="aspect-[16/9] relative">
          <ImageWithFallback
            src={trip.coverImage}
            alt={`${trip.name} editorial cover`}
            className="w-full h-full object-cover"
            fallbackTitle={trip.name}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-6 sm:p-10 text-white">
            <p className="text-xs font-medium tracking-wide text-white/85">
              {trip.destination} · {formatDateRange(trip.startDate, trip.endDate)}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold mt-2">
              {trip.name}
            </h1>
          </div>
        </div>

        <div className="p-6 sm:p-10 lg:p-12 space-y-10">
          {/* Opening Lead */}
          <div className="space-y-4 border-b border-[#F0EDE6] dark:border-[#1A2833] pb-8">
            <p className="font-display text-xl sm:text-2xl leading-relaxed text-[#26353D] dark:text-[#E5E3DD]">
              “{trip.storyIntro}”
            </p>
            <p className="text-xs text-[#60717C] dark:text-[#8E9CA5]">
              Co-authored by {trip.members.map((m) => m.name).join(', ')}
            </p>
          </div>

          {/* Woven Memories & Photographs */}
          {trip.memories.length === 0 && trip.media.length === 0 ? (
            <div className="text-center py-8 space-y-2 text-[#60717C] dark:text-[#8E9CA5]">
              <BookOpen className="w-7 h-7 mx-auto opacity-70" />
              <p className="text-sm">
                Add photos in Gallery and notes in Scrapbook to weave your Trip
                Story here.
              </p>
            </div>
          ) : (
            <div className="space-y-10">
              {trip.memories.map((mem) => (
                <section key={mem.id} className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#0E6B74] dark:text-[#7BC4CB]">
                      Day {mem.dayNumber} · {mem.dateLabel}
                      {mem.locationName ? ` · ${mem.locationName}` : ''}
                    </p>
                    <h2 className="font-display text-2xl font-semibold">
                      {mem.title}
                    </h2>
                  </div>

                  <p className="text-base leading-relaxed text-[#354650] dark:text-[#C9D3D9]">
                    {mem.body}
                  </p>

                  {mem.photoUrl && (
                    <figure className="rounded-2xl overflow-hidden border border-[#E5E2DC] dark:border-[#1E2E3A]">
                      <ImageWithFallback
                        src={mem.photoUrl}
                        alt={mem.title}
                        className="w-full max-h-[420px] object-cover"
                        fallbackTitle={mem.title}
                      />
                      <figcaption className="px-4 py-2.5 text-xs text-[#60717C] dark:text-[#8E9CA5] bg-[#FAF8F5] dark:bg-[#0E1820]">
                        Recorded by {mem.authorName}
                        {mem.locationName ? ` at ${mem.locationName}` : ''}
                      </figcaption>
                    </figure>
                  )}
                </section>
              ))}

              {/* Remaining Photo Spread */}
              {trip.media.length > 0 && (
                <section className="space-y-4 pt-6 border-t border-[#F0EDE6] dark:border-[#1A2833]">
                  <h3 className="font-display text-xl font-semibold">
                    Field Photographs
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {trip.media.slice(0, 4).map((photo) => (
                      <figure
                        key={photo.id}
                        className="rounded-xl overflow-hidden border border-[#E5E2DC] dark:border-[#1E2E3A]"
                      >
                        <div className="aspect-[4/3]">
                          <ImageWithFallback
                            src={photo.url}
                            alt={photo.title}
                            className="w-full h-full object-cover"
                            fallbackTitle={photo.title}
                          />
                        </div>
                        <figcaption className="p-3 text-xs text-[#4B5B65] dark:text-[#B5C1C9]">
                          <span className="font-medium text-[#172228] dark:text-[#F1EFEA]">
                            {photo.title}
                          </span>{' '}
                          — {photo.caption}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
