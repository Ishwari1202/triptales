import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, Info, LogIn, UserPlus, X } from 'lucide-react';
import { PREVIEW_USER } from '../../data/sampleTrips';
import type { AuthMode, UserProfile } from '../../types/trip';
import { computeInitials } from '../../utils/formatters';

const AVATAR_COLORS = ['#0E6B74', '#E26D5A', '#4D7C6B', '#3D5A80', '#9A6B4C'];

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: AuthMode;
  savedProfiles: UserProfile[];
  onClose: () => void;
  onLoginProfile: (profile: UserProfile) => void;
  onCreateProfile: (profile: UserProfile) => void;
}

export function AuthModal({
  isOpen,
  initialMode = 'login',
  savedProfiles,
  onClose,
  onLoginProfile,
  onCreateProfile,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>(
    initialMode === 'signup' ? 'signup' : 'login'
  );
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode === 'signup' ? 'signup' : 'login');
      setError('');
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const switchMode = (nextMode: 'login' | 'signup') => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'signup') {
      const trimmedName = displayName.trim();
      if (trimmedName.length < 2) {
        setError('Please enter your display name (at least 2 characters).');
        return;
      }

      const duplicate = savedProfiles.find(
        (p) => p.email.toLowerCase() === normalizedEmail
      );
      if (duplicate) {
        setError(
          'A demo profile with this email already exists in this browser. Switch to Sign In to log into it.'
        );
        return;
      }

      const newProfile: UserProfile = {
        id: `demo-user-${Date.now()}`,
        displayName: trimmedName,
        email: normalizedEmail,
        avatarInitials: computeInitials(trimmedName),
        avatarColor,
      };

      setDisplayName('');
      setEmail('');
      onCreateProfile(newProfile);
      return;
    }

    const matchedProfile =
      savedProfiles.find((p) => p.email.toLowerCase() === normalizedEmail) ??
      (normalizedEmail === PREVIEW_USER.email.toLowerCase()
        ? { ...PREVIEW_USER }
        : null);

    if (!matchedProfile) {
      setError(
        'No local demo profile found for this email in your browser. Create a demo profile first or select a saved profile below.'
      );
      return;
    }

    setEmail('');
    onLoginProfile(matchedProfile);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111C24] border border-[#E5E2DC] dark:border-[#1E2E3A] p-6 sm:p-8 shadow-xl relative max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication modal"
          className="absolute top-4 right-4 w-10 h-10 rounded-xl flex items-center justify-center text-[#60717C] hover:bg-[#FAF8F5] dark:hover:bg-[#192732] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="pr-8">
          <p className="text-xs font-medium text-[#0E6B74] dark:text-[#7BC4CB]">
            TripTales Demo Mode
          </p>
          <h2
            id="auth-modal-title"
            className="font-display text-2xl font-semibold mt-1"
          >
            {mode === 'signup'
              ? 'Create your demo profile'
              : 'Welcome back to TripTales'}
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mt-4 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EFECE5] dark:bg-[#131F28]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => switchMode('login')}
            className={`min-h-[38px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-white dark:bg-[#1D2D38] text-[#172228] dark:text-[#F1EFEA] shadow-xs'
                : 'text-[#556670] dark:text-[#98A7B0] hover:text-[#172228] dark:hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => switchMode('signup')}
            className={`min-h-[38px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              mode === 'signup'
                ? 'bg-white dark:bg-[#1D2D38] text-[#172228] dark:text-[#F1EFEA] shadow-xs'
                : 'text-[#556670] dark:text-[#98A7B0] hover:text-[#172228] dark:hover:text-white'
            }`}
          >
            Sign Up / Create Profile
          </button>
        </div>

        <div
          role="status"
          className="mt-4 p-3 rounded-xl bg-[#F4F7F7] dark:bg-[#15242B] border border-[#DCE6E7] dark:border-[#213742] flex items-start gap-2.5 text-xs text-[#354650] dark:text-[#B5C1C9]"
        >
          <Info
            className="w-4 h-4 text-[#0E6B74] dark:text-[#7BC4CB] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span className="leading-relaxed">
            Demo mode only — not secure account authentication. Profiles are
            stored locally in this browser&apos;s{' '}
            <span className="font-mono">localStorage</span>; no passwords or
            credentials are stored or sent to any server.
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 p-3 rounded-xl bg-[#FDF2F0] dark:bg-[#2F1A18] border border-[#F3C8C1] dark:border-[#5D2C27] flex items-start gap-2 text-xs text-[#A33024] dark:text-[#F5A399]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'signup' && (
            <>
              <div className="flex items-center gap-4">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center text-white font-display text-lg font-semibold shrink-0"
                  style={{ backgroundColor: avatarColor }}
                  aria-hidden="true"
                >
                  {computeInitials(displayName || 'TT')}
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[#354650] dark:text-[#C9D3D9]">
                    Choose Avatar Color
                  </p>
                  <div className="flex items-center gap-2">
                    {AVATAR_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setAvatarColor(color)}
                        aria-label={`Select avatar color ${color}`}
                        className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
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

              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium text-[#354650] dark:text-[#C9D3D9] mb-1.5"
                >
                  Display Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Ishwari Mhetre"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm focus:outline-none focus:border-[#0E6B74]"
                />
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-medium text-[#354650] dark:text-[#C9D3D9] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm focus:outline-none focus:border-[#0E6B74]"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0E6B74] hover:bg-[#0A5259] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {mode === 'signup' ? (
              <>
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                <span>Create Demo Profile</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Sign In (Demo)</span>
              </>
            )}
          </button>
        </form>

        {mode === 'login' && (
          <div className="mt-5 pt-4 border-t border-[#F0EDE6] dark:border-[#1E2E3A] space-y-3">
            {savedProfiles.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-medium text-[#60717C] dark:text-[#8E9CA5]">
                  Saved demo profiles on this browser
                </p>
                <div className="space-y-2">
                  {savedProfiles.map((profile) => (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => onLoginProfile(profile)}
                      className="w-full p-2.5 rounded-xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-[#FAF8F5] dark:bg-[#0E1820] hover:border-[#0E6B74] flex items-center gap-3 text-left transition-colors cursor-pointer"
                    >
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
                        style={{ backgroundColor: profile.avatarColor }}
                      >
                        {profile.avatarInitials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold truncate">
                          {profile.displayName}
                        </p>
                        <p className="text-[11px] text-[#60717C] dark:text-[#8E9CA5] truncate">
                          {profile.email}
                        </p>
                      </div>
                      <span className="text-[11px] font-medium text-[#0E6B74] dark:text-[#7BC4CB] shrink-0">
                        Sign In
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => onLoginProfile({ ...PREVIEW_USER })}
              className="w-full min-h-[40px] px-3.5 py-2 rounded-xl border border-[#D8D3C8] dark:border-[#263845] hover:border-[#0E6B74] text-xs font-medium text-[#354650] dark:text-[#C9D3D9] flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Quick Demo: Continue as {PREVIEW_USER.displayName}</span>
            </button>
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-[#F0EDE6] dark:border-[#1E2E3A] flex items-center justify-between text-xs text-[#60717C] dark:text-[#8E9CA5]">
          {mode === 'login' ? (
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className="hover:text-[#0E6B74] dark:hover:text-[#7BC4CB] cursor-pointer"
            >
              New here? Create a demo profile
            </button>
          ) : (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="hover:text-[#0E6B74] dark:hover:text-[#7BC4CB] cursor-pointer"
            >
              Already created a demo profile? Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
