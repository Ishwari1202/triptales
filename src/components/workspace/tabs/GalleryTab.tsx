import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  Film,
  Heart,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { saveLocalMediaBlob } from '../../../lib/localMediaStore';
import type { Trip, TripMedia, UserProfile } from '../../../types/trip';
import { computeFileHash } from '../../../utils/formatters';
import { ImageWithFallback } from '../../common/ImageWithFallback';

interface GalleryTabProps {
  trip: Trip;
  currentUser: UserProfile;
  onAddMedia: (items: TripMedia[]) => void;
  onToggleFavouriteMedia: (mediaId: string) => void;
  onDeleteMedia: (mediaId: string) => void;
}

interface PendingUpload {
  file: File;
  previewUrl: string;
  type: 'photo' | 'video';
  hash: string;
  isDuplicate: boolean;
  caption: string;
}

export function GalleryTab({
  trip,
  currentUser,
  onAddMedia,
  onToggleFavouriteMedia,
  onDeleteMedia,
}: GalleryTabProps) {
  const [filter, setFilter] = useState<'all' | 'favourites' | 'videos'>('all');
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [pendingUploads, setPendingUploads] = useState<PendingUpload[]>([]);
  const [uploadError, setUploadError] = useState('');

  const filteredMedia = useMemo(() => {
    return trip.media.filter((item) => {
      if (filter === 'favourites') return item.isFavourite;
      if (filter === 'videos') return item.type === 'video';
      return true;
    });
  }, [trip.media, filter]);

  const groupedByDate = useMemo(() => {
    const groups: Record<string, TripMedia[]> = {};
    for (const item of filteredMedia) {
      const key = item.uploadedAt;
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    }
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [filteredMedia]);

  const lightboxIndex = filteredMedia.findIndex((m) => m.id === lightboxId);
  const activeItem = lightboxIndex >= 0 ? filteredMedia[lightboxIndex] : null;

  useEffect(() => {
    if (!activeItem) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxId(null);
      if (e.key === 'ArrowRight' && lightboxIndex < filteredMedia.length - 1) {
        setLightboxId(filteredMedia[lightboxIndex + 1].id);
      }
      if (e.key === 'ArrowLeft' && lightboxIndex > 0) {
        setLightboxId(filteredMedia[lightboxIndex - 1].id);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeItem, lightboxIndex, filteredMedia]);

  const processFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadError('');

    const existingHashes = new Set(
      trip.media.map((m) => m.fileHash).filter(Boolean)
    );
    const nextPending: PendingUpload[] = [];

    for (const file of Array.from(files)) {
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');
      if (!isImage && !isVideo) {
        setUploadError(
          `Skipped "${file.name}". Only image and video files are supported.`
        );
        continue;
      }
      if (file.size > 50 * 1024 * 1024) {
        setUploadError(`"${file.name}" exceeds the 50 MB preview limit.`);
        continue;
      }

      const hash = await computeFileHash(file);
      const isDuplicate =
        existingHashes.has(hash) ||
        pendingUploads.some((p) => p.hash === hash) ||
        nextPending.some((p) => p.hash === hash);

      nextPending.push({
        file,
        previewUrl: URL.createObjectURL(file),
        type: isVideo ? 'video' : 'photo',
        hash,
        isDuplicate,
        caption: '',
      });
    }

    setPendingUploads((prev) => [...prev, ...nextPending]);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    void processFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void processFiles(e.dataTransfer.files);
  };

  const handleConfirmUpload = () => {
    const today = new Date().toISOString().slice(0, 10);
    const stamp = Date.now();
    const newItems: TripMedia[] = pendingUploads.map((item, idx) => {
      const mediaId = `media-${stamp}-${idx}`;
      void saveLocalMediaBlob(mediaId, item.file);
      return {
        id: mediaId,
        tripId: trip.id,
        type: item.type,
        url: item.previewUrl,
        title: item.file.name.replace(/\.[^/.]+$/, ''),
        caption: item.caption.trim() || 'Saved locally on this device.',
        uploadedBy: currentUser.displayName,
        uploadedAt: today,
        timeOfDay: 'afternoon',
        dayNumber: 1,
        isFavourite: false,
        likes: 0,
        fileHash: item.hash,
        localMediaKey: mediaId,
      };
    });

    onAddMedia(newItems);
    setPendingUploads([]);
  };

  const handleDownload = (item: TripMedia) => {
    const link = document.createElement('a');
    link.href = item.url;
    link.download = `${item.title.replace(/\s+/g, '-').toLowerCase()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      {/* Upload Dropzone (Local Preview + SHA-256 Duplicate Detection Demo) */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors ${
          isDragging
            ? 'border-[#0E6B74] bg-[#EBF4F5] dark:bg-[#132930]'
            : 'border-[#D8D3C8] dark:border-[#263845] bg-white dark:bg-[#111C24]'
        }`}
      >
        <div className="max-w-lg mx-auto space-y-3">
          <div className="w-11 h-11 rounded-xl bg-[#E6F1F2] dark:bg-[#162C33] text-[#0E6B74] dark:text-[#7BC4CB] flex items-center justify-center mx-auto">
            <Upload className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="font-display text-xl font-semibold">
            Add photos or videos to {trip.name}
          </h3>
          <p className="text-xs sm:text-sm text-[#60717C] dark:text-[#8E9CA5]">
            Drag and drop files here or select from your device. Photos are
            stored only on this browser/device (not uploaded to cloud storage)
            with local SHA-256 duplicate detection.
          </p>
          <div className="pt-1">
            <label className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0E6B74] hover:bg-[#0A5259] text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>Select Photos or Videos</span>
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>
          {uploadError && (
            <p className="text-xs text-[#B9382C] dark:text-[#F08A7E] pt-1">
              {uploadError}
            </p>
          )}
        </div>
      </div>

      {/* Preview Queue Before Confirming Upload */}
      {pendingUploads.length > 0 && (
        <div className="rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-display text-lg font-semibold">
                Ready to add ({pendingUploads.length})
              </h4>
              <p className="text-xs text-[#60717C] dark:text-[#8E9CA5]">
                Review captions and duplicate checks before adding to the gallery.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPendingUploads([])}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] text-xs font-medium cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleConfirmUpload}
                className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0E6B74] text-white text-xs font-medium cursor-pointer"
              >
                Add to Preview Gallery
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendingUploads.map((item, idx) => (
              <div
                key={`${item.hash}-${idx}`}
                className="rounded-xl border border-[#E5E2DC] dark:border-[#1E2E3A] overflow-hidden bg-[#FAF8F5] dark:bg-[#0E1820]"
              >
                <div className="aspect-[4/3] relative bg-black/5">
                  {item.type === 'video' ? (
                    <video
                      src={item.previewUrl}
                      className="w-full h-full object-cover"
                      controls
                    />
                  ) : (
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <button
                    type="button"
                    aria-label={`Remove ${item.file.name}`}
                    onClick={() =>
                      setPendingUploads((prev) =>
                        prev.filter((_, i) => i !== idx)
                      )
                    }
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/65 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-3 space-y-2">
                  {item.isDuplicate && (
                    <div className="flex items-center gap-1.5 text-xs text-[#A35214] dark:text-[#F4B47C]">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>Duplicate file hash detected in this trip</span>
                    </div>
                  )}
                  <input
                    type="text"
                    value={item.caption}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPendingUploads((prev) =>
                        prev.map((p, i) =>
                          i === idx ? { ...p, caption: val } : p
                        )
                      );
                    }}
                    placeholder="Add an optional caption..."
                    className="w-full px-3 py-1.5 rounded-lg border border-[#D8D3C8] dark:border-[#263845] bg-white dark:bg-[#111C24] text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFECE5] dark:bg-[#131F28]">
          {(
            [
              { id: 'all', label: `All Media (${trip.media.length})` },
              {
                id: 'favourites',
                label: `Favourites (${trip.media.filter((m) => m.isFavourite).length})`,
              },
              {
                id: 'videos',
                label: `Videos (${trip.media.filter((m) => m.type === 'video').length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white dark:bg-[#1D2D38] text-[#172228] dark:text-[#F1EFEA]'
                  : 'text-[#556670] dark:text-[#98A7B0]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Date-Grouped Gallery Grid */}
      {groupedByDate.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8D3C8] dark:border-[#263845] p-10 text-center space-y-2">
          <p className="font-display text-lg font-semibold">No media to show</p>
          <p className="text-sm text-[#60717C] dark:text-[#8E9CA5]">
            Upload photographs above or switch filters to view all trip media.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedByDate.map(([dateKey, items]) => (
            <section key={dateKey} className="space-y-3">
              <h4 className="text-xs font-medium text-[#60717C] dark:text-[#8E9CA5] border-b border-[#E5E2DC] dark:border-[#1E2E3A] pb-2 tabular-nums">
                {new Date(`${dateKey}T00:00:00`).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}{' '}
                · {items.length} {items.length === 1 ? 'item' : 'items'}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] overflow-hidden flex flex-col"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden group">
                      <button
                        type="button"
                        onClick={() => setLightboxId(item.id)}
                        className="w-full h-full block cursor-pointer"
                        aria-label={`View ${item.title} full screen`}
                      >
                        <ImageWithFallback
                          src={item.url}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                          fallbackTitle={item.title}
                        />
                      </button>

                      {item.type === 'video' && (
                        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/70 text-white text-[11px] font-medium inline-flex items-center gap-1">
                          <Film className="w-3 h-3" />
                          <span>Video</span>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => onToggleFavouriteMedia(item.id)}
                        aria-label={
                          item.isFavourite
                            ? `Unfavourite ${item.title}`
                            : `Favourite ${item.title}`
                        }
                        className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 dark:bg-[#111C24]/90 flex items-center justify-center cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            item.isFavourite
                              ? 'fill-[#E26D5A] text-[#E26D5A]'
                              : 'text-[#354650] dark:text-[#C9D3D9]'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <p className="text-sm font-semibold">{item.title}</p>
                        {item.caption && (
                          <p className="text-xs text-[#4B5B65] dark:text-[#B5C1C9] mt-1 leading-relaxed">
                            {item.caption}
                          </p>
                        )}
                      </div>

                      <div className="pt-2 border-t border-[#F0EDE6] dark:border-[#1A2833] flex items-center justify-between text-xs text-[#60717C] dark:text-[#8E9CA5]">
                        <span>
                          {item.uploadedBy}
                          {item.locationName ? ` · ${item.locationName}` : ''}
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDownload(item)}
                            aria-label={`Download ${item.title}`}
                            className="p-1.5 rounded-lg hover:bg-[#FAF8F5] dark:hover:bg-[#182631] cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          {(item.uploadedById
                            ? item.uploadedById === currentUser.id
                            : item.uploadedBy === currentUser.displayName) && (
                            <button
                              type="button"
                              onClick={() => onDeleteMedia(item.id)}
                              aria-label={`Delete ${item.title}`}
                              className="p-1.5 rounded-lg hover:text-[#B9382C] hover:bg-[#FAF8F5] dark:hover:bg-[#182631] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Fullscreen Image Lightbox */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 bg-black/92 text-white flex flex-col justify-between p-4 sm:p-6"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="font-display text-lg font-medium truncate">
                {activeItem.title}
              </p>
              <p className="text-xs text-white/75 truncate">
                {activeItem.uploadedBy} · {activeItem.uploadedAt}
                {activeItem.locationName ? ` · ${activeItem.locationName}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleDownload(activeItem)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Download</span>
              </button>
              <button
                type="button"
                onClick={() => setLightboxId(null)}
                aria-label="Close lightbox"
                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center relative my-4 min-h-0">
            {lightboxIndex > 0 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxId(filteredMedia[lightboxIndex - 1].id)
                }
                aria-label="Previous photo"
                className="absolute left-2 sm:left-4 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 flex items-center justify-center cursor-pointer z-10"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            {activeItem.type === 'video' && activeItem.url.startsWith('blob:') ? (
              <video
                src={activeItem.url}
                controls
                className="max-h-full max-w-full rounded-lg"
              />
            ) : (
              <img
                src={activeItem.url}
                alt={activeItem.title}
                className="max-h-full max-w-full object-contain rounded-lg"
              />
            )}

            {lightboxIndex < filteredMedia.length - 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxId(filteredMedia[lightboxIndex + 1].id)
                }
                aria-label="Next photo"
                className="absolute right-2 sm:right-4 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 flex items-center justify-center cursor-pointer z-10"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          <p className="text-center text-sm text-white/85 max-w-2xl mx-auto">
            {activeItem.caption}
          </p>
        </div>
      )}
    </div>
  );
}
