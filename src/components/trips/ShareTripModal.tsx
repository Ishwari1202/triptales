import { useState } from 'react';
import {
  Check,
  Copy,
  Globe,
  Link2,
  Lock,
  RefreshCw,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { LinkPermission, PrivacyMode, Trip } from '../../types/trip';
import { generateDemoShareToken } from '../../utils/formatters';

interface ShareTripModalProps {
  trip: Trip;
  isOpen: boolean;
  onClose: () => void;
  onUpdatePrivacy: (
    privacy: PrivacyMode,
    linkPermission: LinkPermission,
    newToken?: string
  ) => Promise<void> | void;
}

export function ShareTripModal({
  trip,
  isOpen,
  onClose,
  onUpdatePrivacy,
}: ShareTripModalProps) {
  const [copied, setCopied] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const isOwner = trip.isSample || trip.ownership === 'created';
  const canGenerateInvite =
    trip.isSample ||
    trip.currentUserRole === 'owner' ||
    trip.currentUserRole === 'admin';

  const hasShareToken = Boolean(trip.shareToken);
  const shareUrl = hasShareToken
    ? `${window.location.origin}/?invite=${trip.shareToken}`
    : '';

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard fallback handled visually
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrivacyChange = async (
    privacy: PrivacyMode,
    linkPermission: LinkPermission
  ) => {
    setError('');
    setIsUpdating(true);
    try {
      await onUpdatePrivacy(privacy, linkPermission);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Only the trip owner can change privacy settings.'
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRegenerate = async () => {
    setError('');
    setIsUpdating(true);
    try {
      const nextToken = generateDemoShareToken();
      await onUpdatePrivacy(trip.privacy, trip.linkPermission, nextToken);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not generate a new invitation link.'
      );
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-trip-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#111C24] border border-[#E5E2DC] dark:border-[#1E2E3A] p-6 space-y-5 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[#0E6B74] dark:text-[#7BC4CB]">
              Access &amp; Sharing
            </p>
            <h2
              id="share-trip-title"
              className="font-display text-2xl font-semibold"
            >
              Share {trip.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#60717C] hover:bg-[#FAF8F5] dark:hover:bg-[#192732] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <p className="text-xs text-[#B9382C] dark:text-[#F08A7E]">{error}</p>
        )}

        {/* Privacy selector */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#354650] dark:text-[#C9D3D9]">
              Visibility
            </p>
            {!isOwner && (
              <span className="text-[11px] text-[#60717C] dark:text-[#8E9CA5]">
                Owner only
              </span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { id: 'private', label: 'Private', icon: Lock },
                { id: 'link', label: 'With Link', icon: Link2 },
                { id: 'public', label: 'Public', icon: Globe },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = trip.privacy === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!isOwner || isUpdating}
                  onClick={() =>
                    void handlePrivacyChange(opt.id, trip.linkPermission)
                  }
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                    active
                      ? 'border-[#0E6B74] bg-[#EBF4F5] dark:bg-[#142930] text-[#0E6B74] dark:text-[#7BC4CB]'
                      : 'border-[#E5E2DC] dark:border-[#1E2E3A]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {trip.privacy === 'link' && (
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1820] border border-[#E5E2DC] dark:border-[#1E2E3A]">
            <span className="text-xs font-medium">Permission for link holders</span>
            <select
              disabled={!isOwner || isUpdating}
              value={trip.linkPermission}
              onChange={(e) =>
                void handlePrivacyChange(
                  trip.privacy,
                  e.target.value as LinkPermission
                )
              }
              aria-label="Link holder permission"
              className="min-h-[38px] px-3 py-1 rounded-lg border border-[#D8D3C8] dark:border-[#263845] bg-white dark:bg-[#111C24] text-xs font-medium disabled:opacity-60"
            >
              <option value="view">View only</option>
              <option value="contribute">View &amp; contribute</option>
            </select>
          </div>
        )}

        {/* Shareable link + QR */}
        {canGenerateInvite ? (
          <div className="flex flex-col sm:flex-row gap-4 items-center p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1820] border border-[#E5E2DC] dark:border-[#1E2E3A]">
            {hasShareToken && (
              <div className="p-2 bg-white rounded-lg shrink-0">
                <QRCodeSVG value={shareUrl} size={96} level="M" />
              </div>
            )}
            <div className="flex-1 w-full space-y-2.5">
              <p className="text-xs font-medium text-[#354650] dark:text-[#C9D3D9]">
                Preview Invitation Link (Demo Only)
              </p>
              {hasShareToken ? (
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  aria-label="Trip invitation URL"
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] font-mono text-xs"
                />
              ) : (
                <p className="text-xs text-[#60717C] dark:text-[#8E9CA5] leading-relaxed">
                  Generate a demo invitation URL to preview the sharing flow.
                </p>
              )}
              <p className="text-[11px] text-[#60717C] dark:text-[#8E9CA5] leading-relaxed">
                Live multi-user collaboration, shared trip access, and revocable
                invite tokens require a backend server.
              </p>
              <div className="flex items-center gap-2">
                {hasShareToken && (
                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#0E6B74] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copied ? 'Copied' : 'Copy Link'}</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() => void handleRegenerate()}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#D8D3C8] dark:border-[#263845] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>
                    {hasShareToken ? 'Rotate Preview Link' : 'Generate Preview Link'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-[#60717C] dark:text-[#8E9CA5]">
            Only trip owners and admins can generate or rotate invitation links.
          </p>
        )}
      </div>
    </div>
  );
}
