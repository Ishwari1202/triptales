import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, Check, Info } from 'lucide-react';
import type { UserProfile } from '../../types/trip';
import { computeInitials } from '../../utils/formatters';
import { ThemeToggle } from '../common/ThemeToggle';

interface ProfileViewProps {
  user: UserProfile;
  onUpdateUser: (updated: UserProfile) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const AVATAR_COLORS = ['#0E6B74', '#E26D5A', '#4D7C6B', '#3D5A80', '#9A6B4C'];

export function ProfileView({
  user,
  onUpdateUser,
  isDark,
  onToggleTheme,
}: ProfileViewProps) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [email, setEmail] = useState(user.email);
  const [homeCity, setHomeCity] = useState(user.homeCity ?? '');
  const [bio, setBio] = useState(user.bio ?? '');
  const [avatarColor, setAvatarColor] = useState(user.avatarColor);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDisplayName(user.displayName);
    setEmail(user.email);
    setHomeCity(user.homeCity ?? '');
    setBio(user.bio ?? '');
    setAvatarColor(user.avatarColor);
  }, [user.id, user.displayName, user.email, user.homeCity, user.bio, user.avatarColor]);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaved(false);
    const trimmedName = displayName.trim();
    const normalizedEmail = email.trim().toLowerCase();
    if (trimmedName.length < 2) {
      setError('Display name must be at least 2 characters.');
      return;
    }
    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsSaving(true);
    onUpdateUser({
      ...user,
      displayName: trimmedName,
      email: normalizedEmail,
      avatarInitials: computeInitials(trimmedName),
      avatarColor,
      homeCity: homeCity.trim() || undefined,
      bio: bio.trim() || undefined,
    });
    setIsSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="pb-6 border-b border-[#E5E2DC] dark:border-[#1E2E3A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#0E6B74] dark:text-[#7BC4CB]">
            Account &amp; Preferences
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight mt-1">
            Traveler Profile
          </h1>
        </div>
        <ThemeToggle isDark={isDark} onToggle={onToggleTheme} showLabel />
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] p-6 sm:p-8 space-y-6"
      >
        {error && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-[#FDF2F0] dark:bg-[#2F1A18] border border-[#F3C8C1] dark:border-[#5D2C27] flex items-center gap-2 text-xs text-[#A33024] dark:text-[#F5A399]"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-white font-display text-2xl font-semibold shrink-0"
            style={{ backgroundColor: avatarColor }}
          >
            {computeInitials(displayName || user.displayName)}
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">Profile accent color</p>
            <div className="flex items-center gap-2.5">
              {AVATAR_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setAvatarColor(color)}
                  aria-label={`Select color ${color}`}
                  className={`w-8 h-8 rounded-full cursor-pointer transition-transform ${
                    avatarColor === color
                      ? 'ring-2 ring-offset-2 ring-[#0E6B74] scale-105'
                      : ''
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="profile-name"
              className="block text-xs font-medium text-[#354650] dark:text-[#C9D3D9] mb-1.5"
            >
              Display Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm focus:outline-none focus:border-[#0E6B74]"
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="block text-xs font-medium text-[#354650] dark:text-[#C9D3D9] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm focus:outline-none focus:border-[#0E6B74]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-city"
            className="block text-xs font-medium text-[#354650] dark:text-[#C9D3D9] mb-1.5"
          >
            Home City
          </label>
          <input
            id="profile-city"
            type="text"
            value={homeCity}
            onChange={(e) => setHomeCity(e.target.value)}
            placeholder="e.g. Pune, India"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm focus:outline-none focus:border-[#0E6B74]"
          />
        </div>

        <div>
          <label
            htmlFor="profile-bio"
            className="block text-xs font-medium text-[#354650] dark:text-[#C9D3D9] mb-1.5"
          >
            Travel Bio
          </label>
          <textarea
            id="profile-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share a short note about how you like to travel..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm focus:outline-none focus:border-[#0E6B74]"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <p className="text-xs text-[#60717C] dark:text-[#8E9CA5]">
            Saved in this browser only (frontend demo mode — not synced to a server).
          </p>
          <button
            type="submit"
            disabled={isSaving}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0E6B74] hover:bg-[#0A5259] disabled:opacity-60 text-white text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            {saved ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Saved in browser</span>
              </>
            ) : isSaving ? (
              <span>Saving...</span>
            ) : (
              <span>Save Demo Profile</span>
            )}
          </button>
        </div>
      </form>

      {/* Honest Frontend-Only Mode Status */}
      <div className="rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Info className="w-4 h-4 text-[#0E6B74] dark:text-[#7BC4CB]" aria-hidden="true" />
          <span>Frontend-Only Mode</span>
        </div>
        <p className="text-sm text-[#4B5B65] dark:text-[#B5C1C9] leading-relaxed">
          TripTales is currently running as a static frontend demo. Profile
          preferences and trip edits are stored locally in your browser; account
          authentication, cloud media storage, cross-device sync, and real-time
          friend collaboration require a backend service.
        </p>
      </div>
    </div>
  );
}
