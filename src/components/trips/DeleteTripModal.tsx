import { useEffect, useState } from 'react';
import { AlertCircle, AlertTriangle, X } from 'lucide-react';
import type { Trip } from '../../types/trip';

interface DeleteTripModalProps {
  trip: Trip | null;
  onClose: () => void;
  onConfirmDelete: (tripId: string) => Promise<void> | void;
}

export function DeleteTripModal({
  trip,
  onClose,
  onConfirmDelete,
}: DeleteTripModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    setIsDeleting(false);
    if (!trip) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDeleting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [trip, onClose, isDeleting]);

  if (!trip) return null;

  const isOwner = trip.ownership === 'created';

  const handleConfirm = async () => {
    setError('');
    setIsDeleting(true);
    try {
      await onConfirmDelete(trip.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not delete this trip. Please try again.'
      );
      setIsDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-trip-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111C24] border border-[#E5E2DC] dark:border-[#1E2E3A] p-6 space-y-5 shadow-xl relative">
        <button
          type="button"
          onClick={onClose}
          disabled={isDeleting}
          aria-label="Close delete confirmation"
          className="absolute top-4 right-4 w-10 h-10 rounded-xl flex items-center justify-center text-[#60717C] hover:bg-[#FAF8F5] dark:hover:bg-[#192732] cursor-pointer disabled:opacity-60"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-3.5 pr-8">
          <div className="w-10 h-10 rounded-xl bg-[#FDF2F0] dark:bg-[#2F1A18] text-[#B9382C] dark:text-[#F08A7E] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#B9382C] dark:text-[#F08A7E]">
              {isOwner ? 'Delete Trip Space' : 'Remove Trip'}
            </p>
            <h2
              id="delete-trip-title"
              className="font-display text-2xl font-semibold mt-0.5"
            >
              {isOwner ? `Delete "${trip.name}"?` : `Remove "${trip.name}"?`}
            </h2>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-[#FDF2F0] dark:bg-[#2F1A18] border border-[#F3C8C1] dark:border-[#5D2C27] flex items-center gap-2 text-xs text-[#A33024] dark:text-[#F5A399]"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <p className="text-sm leading-relaxed text-[#4B5B65] dark:text-[#B5C1C9]">
          {isOwner
            ? `This will permanently remove "${trip.name}" (${trip.destination}) along with its scrapbook memories and pinned places.`
            : `This will remove "${trip.name}" (${trip.destination}) from your trips and leave the shared trip space.`}
        </p>

        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D8D3C8] dark:border-[#263845] text-sm font-medium hover:border-[#0E6B74] transition-colors cursor-pointer disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleConfirm()}
            disabled={isDeleting}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#B9382C] hover:bg-[#9C2C22] disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            {isDeleting
              ? isOwner
                ? 'Deleting...'
                : 'Removing...'
              : isOwner
                ? 'Delete Trip'
                : 'Remove Trip'}
          </button>
        </div>
      </div>
    </div>
  );
}
