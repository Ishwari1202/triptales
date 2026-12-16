import { useState, type FormEvent } from 'react';
import { Heart, MessageSquare, Plus, Send } from 'lucide-react';
import type { Trip, TripMemory, UserProfile } from '../../../types/trip';
import { ImageWithFallback } from '../../common/ImageWithFallback';

interface MemoriesTabProps {
  trip: Trip;
  currentUser: UserProfile;
  onAddMemory: (memory: TripMemory) => void;
  onToggleLikeMemory: (memoryId: string) => void;
  onAddComment: (memoryId: string, text: string) => void;
}

const CATEGORY_LABELS: Record<TripMemory['category'], string> = {
  story: 'Trip Story',
  funny: 'Funny Incident',
  note: 'Journal Note',
  milestone: 'Milestone',
};

export function MemoriesTab({
  trip,
  currentUser,
  onAddMemory,
  onToggleLikeMemory,
  onAddComment,
}: MemoriesTabProps) {
  const [showComposer, setShowComposer] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<TripMemory['category']>('story');
  const [locationName, setLocationName] = useState('');
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  const handleCreateMemory = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;

    const newMemory: TripMemory = {
      id: `mem-${Date.now()}`,
      tripId: trip.id,
      title: title.trim(),
      body: body.trim(),
      category,
      dayNumber: 1,
      timeOfDay: 'evening',
      dateLabel: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      locationName: locationName.trim() || undefined,
      authorName: currentUser.displayName,
      authorInitials: currentUser.avatarInitials,
      authorColor: currentUser.avatarColor,
      likes: 0,
      likedByMe: false,
      comments: [],
    };
    onAddMemory(newMemory);
    setTitle('');
    setBody('');
    setLocationName('');
    setShowComposer(false);
  };

  const handleCommentSubmit = (memoryId: string, e: FormEvent) => {
    e.preventDefault();
    const text = (commentInputs[memoryId] || '').trim();
    if (!text) return;
    onAddComment(memoryId, text);
    setCommentInputs((prev) => ({ ...prev, [memoryId]: '' }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl font-semibold">
            Digital Scrapbook
          </h3>
          <p className="text-sm text-[#60717C] dark:text-[#8E9CA5] mt-0.5">
            Personal stories, funny detours, inside jokes, and group replies.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowComposer((prev) => !prev)}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0E6B74] hover:bg-[#0A5259] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Write a Memory</span>
        </button>
      </div>

      {showComposer && (
        <form
          onSubmit={handleCreateMemory}
          className="rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1">
                Memory Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Missed the last ferry by two minutes"
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Category</label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as TripMemory['category'])
                }
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm"
              >
                <option value="story">Trip Story</option>
                <option value="funny">Funny Incident</option>
                <option value="note">Journal Note</option>
                <option value="milestone">Milestone</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              Place (optional)
            </label>
            <input
              type="text"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              placeholder="e.g. Vengurla Pier"
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Your Story</label>
            <textarea
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write down the details before they fade..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-[#D8D3C8] dark:border-[#263845] text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] px-5 py-2 rounded-xl bg-[#0E6B74] text-white text-xs font-medium cursor-pointer"
            >
              Post to Scrapbook
            </button>
          </div>
        </form>
      )}

      {trip.memories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8D3C8] dark:border-[#263845] p-10 text-center space-y-3">
          <p className="font-display text-xl font-semibold">
            Your scrapbook is waiting for its first story
          </p>
          <p className="text-sm text-[#60717C] dark:text-[#8E9CA5] max-w-md mx-auto">
            Capture funny detours, favorite meals, and quiet moments so your group
            can read and reply together.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {trip.memories.map((mem) => (
            <article
              key={mem.id}
              className="rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] overflow-hidden flex flex-col justify-between"
            >
              <div>
                {mem.photoUrl && (
                  <div className="aspect-[16/9] overflow-hidden">
                    <ImageWithFallback
                      src={mem.photoUrl}
                      alt={mem.title}
                      className="w-full h-full object-cover"
                      fallbackTitle={mem.title}
                    />
                  </div>
                )}

                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#60717C] dark:text-[#8E9CA5]">
                    <span>
                      {CATEGORY_LABELS[mem.category]} · Day {mem.dayNumber}
                      {mem.locationName ? ` · ${mem.locationName}` : ''}
                    </span>
                    <span>{mem.dateLabel}</span>
                  </div>

                  <h4 className="font-display text-2xl font-semibold">
                    {mem.title}
                  </h4>

                  <p className="text-sm leading-relaxed text-[#354650] dark:text-[#C9D3D9]">
                    {mem.body}
                  </p>

                  <div className="pt-2 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-semibold"
                        style={{ backgroundColor: mem.authorColor }}
                      >
                        {mem.authorInitials}
                      </div>
                      <span className="text-xs font-medium">
                        {mem.authorName}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleLikeMemory(mem.id)}
                        className="min-h-[36px] px-2.5 py-1 rounded-lg hover:bg-[#FAF8F5] dark:hover:bg-[#182631] inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer tabular-nums"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            mem.likedByMe
                              ? 'fill-[#E26D5A] text-[#E26D5A]'
                              : 'text-[#60717C]'
                          }`}
                        />
                        <span>{mem.likes}</span>
                      </button>

                      <span className="inline-flex items-center gap-1 text-xs text-[#60717C] dark:text-[#8E9CA5] tabular-nums">
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{mem.comments.length}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Comments Section */}
              <div className="px-6 py-4 bg-[#FAF8F5] dark:bg-[#0E1820] border-t border-[#F0EDE6] dark:border-[#1A2833] space-y-3">
                {mem.comments.map((comment) => (
                  <div key={comment.id} className="flex items-start gap-2.5">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-semibold shrink-0 mt-0.5"
                      style={{ backgroundColor: comment.authorColor }}
                    >
                      {comment.authorInitials}
                    </div>
                    <div className="text-xs leading-relaxed">
                      <span className="font-semibold">{comment.authorName}</span>{' '}
                      <span className="text-[#4B5B65] dark:text-[#B5C1C9]">
                        {comment.text}
                      </span>
                      <span className="text-[11px] text-[#7A8A94] ml-2">
                        {comment.createdAt}
                      </span>
                    </div>
                  </div>
                ))}

                <form
                  onSubmit={(e) => handleCommentSubmit(mem.id, e)}
                  className="flex items-center gap-2 pt-1"
                >
                  <input
                    type="text"
                    value={commentInputs[mem.id] || ''}
                    onChange={(e) =>
                      setCommentInputs((prev) => ({
                        ...prev,
                        [mem.id]: e.target.value,
                      }))
                    }
                    placeholder="Add a comment..."
                    aria-label={`Comment on ${mem.title}`}
                    className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-white dark:bg-[#111C24] text-xs focus:outline-none focus:border-[#0E6B74]"
                  />
                  <button
                    type="submit"
                    aria-label="Post comment"
                    className="w-9 h-9 rounded-xl bg-[#0E6B74] text-white flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
