import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Globe,
  Link2,
  Lock,
  Plus,
  Upload,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { COVER_PRESETS } from '../../data/sampleTrips';
import { generateDemoShareToken } from '../../utils/formatters';
import type {
  LinkPermission,
  PrivacyMode,
  UserProfile,
} from '../../types/trip';

export interface CreateTripSubmitPayload {
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  description: string;
  storyIntro: string;
  coverImageUrl: string;
  privacy: PrivacyMode;
  linkPermission: LinkPermission;
  invitedEmails: string[];
  rawShareToken: string;
}

interface CreateTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onCreateTrip: (payload: CreateTripSubmitPayload) => Promise<void> | void;
}

export function CreateTripModal({
  isOpen,
  onClose,
  onCreateTrip,
}: CreateTripModalProps) {
  const [name, setName] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('2026-12-18');
  const [endDate, setEndDate] = useState('2026-12-21');
  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState(COVER_PRESETS[0].url);
  const [privacy, setPrivacy] = useState<PrivacyMode>('private');
  const [linkPermission, setLinkPermission] = useState<LinkPermission>('view');
  const [inviteEmail, setInviteEmail] = useState('');
  const [invitedEmails, setInvitedEmails] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [coverNotice, setCoverNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shareToken, setShareToken] = useState(() => generateDemoShareToken());

  const shareUrl = `${window.location.origin}/?invite=${shareToken}`;

  if (!isOpen) return null;

  const handleCoverUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file for the trip cover.');
      return;
    }
    setCoverImage(URL.createObjectURL(file));
    setCoverNotice(
      `"${file.name}" is previewed locally in this browser session only (cloud uploads require a backend; choose a preset cover if you want it to survive a page refresh).`
    );
    setError('');
  };

  const handleAddInvite = () => {
    const trimmed = inviteEmail.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) {
      setError('Enter a valid friend email address to invite.');
      return;
    }
    if (!invitedEmails.includes(trimmed)) {
      setInvitedEmails((prev) => [...prev, trimmed]);
    }
    setInviteEmail('');
    setError('');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a trip name.');
      return;
    }
    if (!destination.trim()) {
      setError('Please enter a destination.');
      return;
    }
    if (!startDate) {
      setError('Please select a start date.');
      return;
    }
    if (endDate && startDate && endDate < startDate) {
      setError('End date cannot be earlier than the start date.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      const trimmedDesc = description.trim();
      await onCreateTrip({
        name: name.trim(),
        destination: destination.trim(),
        startDate,
        endDate: endDate || startDate,
        description:
          trimmedDesc ||
          `Shared travel memories and photographs from ${destination.trim()}.`,
        storyIntro:
          trimmedDesc ||
          `Every moment captured by our group in ${destination.trim()}.`,
        coverImageUrl: coverImage,
        privacy,
        linkPermission,
        invitedEmails,
        rawShareToken: shareToken,
      });
      setName('');
      setDestination('');
      setDescription('');
      setInvitedEmails([]);
      setCoverNotice('');
      setShareToken(generateDemoShareToken());
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not create trip. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-trip-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#111C24] border border-[#E5E2DC] dark:border-[#1E2E3A] shadow-xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-[#E5E2DC] dark:border-[#1E2E3A] flex items-center justify-between shrink-0">
          <div>
            <p className="text-xs font-medium text-[#0E6B74] dark:text-[#7BC4CB]">
              New Shared Space
            </p>
            <h2
              id="create-trip-title"
              className="font-display text-2xl font-semibold"
            >
              Create a Trip
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close create trip dialog"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#60717C] hover:bg-[#FAF8F5] dark:hover:bg-[#192732] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[#FDF2F0] dark:bg-[#2F1A18] border border-[#F3C8C1] dark:border-[#5D2C27] flex items-center gap-2 text-xs text-[#A33024] dark:text-[#F5A399]"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="trip-name"
                className="block text-xs font-medium text-[#354650] dark:text-[#C9D3D9] mb-1.5"
              >
                Trip Name *
              </label>
              <input
                id="trip-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Goa Monsoon Escapade"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm focus:outline-none focus:border-[#0E6B74]"
              />
            </div>

            <div>
              <label
                htmlFor="trip-destination"
                className="block text-xs font-medium text-[#354650] dark:text-[#C9D3D9] mb-1.5"
              >
                Destination *
              </label>
              <input
                id="trip-destination"
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Palolem & Canacona, Goa"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm focus:outline-none focus:border-[#0E6B74]"
              />
            </div>

            <div>
              <label
                htmlFor="trip-start"
                className="block text-xs font-medium text-[#354650] dark:text-[#C9D3D9] mb-1.5"
              >
                Start Date
              </label>
              <input
                id="trip-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm focus:outline-none focus:border-[#0E6B74]"
              />
            </div>

            <div>
              <label
                htmlFor="trip-end"
                className="block text-xs font-medium text-[#354650] dark:text-[#C9D3D9] mb-1.5"
              >
                End Date
              </label>
              <input
                id="trip-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm focus:outline-none focus:border-[#0E6B74]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="trip-desc"
              className="block text-xs font-medium text-[#354650] dark:text-[#C9D3D9] mb-1.5"
            >
              Trip Description
            </label>
            <textarea
              id="trip-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A brief note about this adventure..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm focus:outline-none focus:border-[#0E6B74]"
            />
          </div>

          {/* Cover Image Picker */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#354650] dark:text-[#C9D3D9]">
                Cover Image
              </span>
              <label className="text-xs font-medium text-[#0E6B74] dark:text-[#7BC4CB] hover:underline inline-flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Upload custom cover</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverUpload}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {COVER_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setCoverImage(preset.url);
                    setCoverNotice('');
                  }}
                  aria-label={`Use cover ${preset.label}`}
                  className={`aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    coverImage === preset.url
                      ? 'border-[#0E6B74] ring-2 ring-[#0E6B74]/30'
                      : 'border-transparent opacity-80 hover:opacity-100'
                  }`}
                >
                  <img
                    src={preset.url}
                    alt={preset.label}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
            {coverNotice && (
              <p className="text-xs text-[#A35214] dark:text-[#F4B47C]">
                {coverNotice}
              </p>
            )}
          </div>

          {/* Privacy Settings (Private default) */}
          <div className="space-y-3 pt-4 border-t border-[#E5E2DC] dark:border-[#1E2E3A]">
            <p className="text-xs font-medium text-[#354650] dark:text-[#C9D3D9]">
              Privacy Settings (Private by default)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(
                [
                  {
                    id: 'private',
                    title: 'Private',
                    desc: 'Only invited members can access.',
                    icon: Lock,
                  },
                  {
                    id: 'link',
                    title: 'Anyone with link',
                    desc: 'Access via secure sharing link.',
                    icon: Link2,
                  },
                  {
                    id: 'public',
                    title: 'Public',
                    desc: 'Anyone can view public trip page.',
                    icon: Globe,
                  },
                ] as const
              ).map((option) => {
                const Icon = option.icon;
                const active = privacy === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setPrivacy(option.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0E6B74] bg-[#EBF4F5] dark:bg-[#142930]'
                        : 'border-[#E5E2DC] dark:border-[#1E2E3A] hover:border-[#B6C2C9]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <Icon className="w-4 h-4 text-[#0E6B74] dark:text-[#7BC4CB]" />
                      <span>{option.title}</span>
                    </div>
                    <p className="text-xs text-[#60717C] dark:text-[#8E9CA5] mt-1">
                      {option.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {privacy === 'link' && (
              <div className="flex items-center gap-3 pt-1">
                <span className="text-xs text-[#60717C] dark:text-[#8E9CA5]">
                  Link permission:
                </span>
                <select
                  value={linkPermission}
                  onChange={(e) =>
                    setLinkPermission(e.target.value as LinkPermission)
                  }
                  aria-label="Link permission"
                  className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-xs font-medium"
                >
                  <option value="view">View memories only</option>
                  <option value="contribute">View &amp; upload photos</option>
                </select>
              </div>
            )}
          </div>

          {/* Invite Members + Share Link + QR Code */}
          <div className="pt-4 border-t border-[#E5E2DC] dark:border-[#1E2E3A] grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
            <div className="sm:col-span-8 space-y-3">
              <label
                htmlFor="invite-email"
                className="block text-xs font-medium text-[#354650] dark:text-[#C9D3D9]"
              >
                Invite Travel Friends
              </label>
              <div className="flex gap-2">
                <input
                  id="invite-email"
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="friend@example.com"
                  className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm focus:outline-none focus:border-[#0E6B74]"
                />
                <button
                  type="button"
                  onClick={handleAddInvite}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-[#D8D3C8] dark:border-[#263845] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[#0E6B74] cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>

              {invitedEmails.length > 0 && (
                <p className="text-xs text-[#4B5B65] dark:text-[#B5C1C9]">
                  Invited: {invitedEmails.join(' · ')}
                </p>
              )}

              <div className="pt-2 space-y-1.5">
                <span className="block text-xs font-medium text-[#354650] dark:text-[#C9D3D9]">
                  Preview Invitation Link (demo only — requires backend to share)
                </span>
                <p className="text-[11px] text-[#60717C] dark:text-[#8E9CA5]">
                  Collaboration, invitation emails, and cross-device sync are
                  unavailable without a backend. Added emails appear in this
                  browser&apos;s demo roster only.
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    aria-label="Shareable trip link"
                    className="flex-1 min-h-[40px] px-3 py-2 rounded-xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-[#F5F2EC] dark:bg-[#0E1820] font-mono text-xs text-[#4B5B65] dark:text-[#9AA8B1]"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EFECE5] dark:bg-[#192732] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#E4DFD4] cursor-pointer whitespace-nowrap"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#4D7C6B]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="sm:col-span-4 flex flex-col items-center p-4 rounded-xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-[#FAF8F5] dark:bg-[#0E1820]">
              <div className="p-2 bg-white rounded-lg">
                <QRCodeSVG value={shareUrl} size={104} level="M" />
              </div>
              <p className="text-[11px] text-[#60717C] dark:text-[#8E9CA5] mt-2 text-center">
                Preview invite QR (demo)
              </p>
            </div>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-[#E5E2DC] dark:border-[#1E2E3A] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D8D3C8] dark:border-[#263845] text-sm font-medium cursor-pointer disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0E6B74] hover:bg-[#0A5259] disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
            >
              {isSubmitting ? 'Creating Trip...' : 'Create Trip Space'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
