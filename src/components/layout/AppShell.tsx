import type { ReactNode } from 'react';
import {
  Compass,
  FolderHeart,
  Home,
  LogOut,
  Plus,
  User,
} from 'lucide-react';
import type { AppRoute, UserProfile } from '../../types/trip';
import { ThemeToggle } from '../common/ThemeToggle';

interface AppShellProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onCreateTrip: () => void;
  onSignOut: () => void;
  user: UserProfile;
  isDark: boolean;
  onToggleTheme: () => void;
  children: ReactNode;
}

/**
 * Responsive Authenticated App Shell:
 * - Desktop: 256px sidebar with clear primary nav and user profile card
 * - Mobile: Compact 52px top bar + 56px bottom tab bar (combined <15% viewport height)
 */
export function AppShell({
  route,
  onNavigate,
  onCreateTrip,
  onSignOut,
  user,
  isDark,
  onToggleTheme,
  children,
}: AppShellProps) {
  const navItems: { id: AppRoute; label: string; icon: typeof Compass }[] = [
    { id: 'dashboard', label: 'My Memories', icon: FolderHeart },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'home', label: 'Explore Home', icon: Home },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF8F5] dark:bg-[#0B1319] text-[#172228] dark:text-[#F1EFEA]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#101A22] px-5 py-6 justify-between sticky top-0 h-screen">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="font-display text-2xl font-semibold tracking-tight text-[#172228] dark:text-[#F1EFEA] cursor-pointer"
            >
              TripTales
            </button>
          </div>

          <button
            type="button"
            onClick={onCreateTrip}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0E6B74] hover:bg-[#0A5259] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Create New Trip</span>
          </button>

          <nav aria-label="Workspace navigation" className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                route === item.id || (item.id === 'dashboard' && route === 'trip');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-3 transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#E6F1F2] dark:bg-[#162C33] text-[#0E6B74] dark:text-[#7BC4CB]'
                      : 'text-[#4B5B65] dark:text-[#A8B6BF] hover:bg-[#F5F2EC] dark:hover:bg-[#17242E]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-4 pt-6 border-t border-[#E5E2DC] dark:border-[#1E2E3A]">
          <div className="flex items-center justify-between gap-2">
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} showLabel />
          </div>

          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
              style={{ backgroundColor: user.avatarColor }}
              aria-hidden="true"
            >
              {user.avatarInitials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{user.displayName}</p>
              <p className="text-xs text-[#60717C] dark:text-[#8E9CA5] truncate">
                {user.email}
              </p>
              <p className="text-[11px] text-[#0E6B74] dark:text-[#7BC4CB] truncate">
                Demo profile · Browser only
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="w-full min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium text-[#60717C] dark:text-[#9AA8B1] hover:text-[#B9382C] dark:hover:text-[#F08A7E] hover:bg-[#FAF8F5] dark:hover:bg-[#17242E] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Top Header (52px) */}
      <header className="lg:hidden sticky top-0 z-30 h-[52px] px-4 flex items-center justify-between bg-[#FAF8F5]/95 dark:bg-[#0B1319]/95 backdrop-blur-md border-b border-[#E5E2DC] dark:border-[#1E2E3A]">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="font-display text-lg font-semibold tracking-tight text-[#172228] dark:text-[#F1EFEA] whitespace-nowrap"
        >
          TripTales
        </button>
        <div className="flex items-center gap-2">
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
          <button
            type="button"
            onClick={onCreateTrip}
            aria-label="Create new trip"
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#0E6B74] text-white text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Trip</span>
          </button>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 min-w-0 pb-20 lg:pb-10">{children}</main>

      {/* Mobile Bottom Tab Bar (56px) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 dark:bg-[#101A22]/95 backdrop-blur-md border-t border-[#E5E2DC] dark:border-[#1E2E3A] grid grid-cols-4 items-center"
      >
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium ${
            route === 'dashboard' || route === 'trip'
              ? 'text-[#0E6B74] dark:text-[#7BC4CB]'
              : 'text-[#60717C] dark:text-[#8E9CA5]'
          }`}
        >
          <FolderHeart className="w-5 h-5 mb-0.5" aria-hidden="true" />
          <span>Trips</span>
        </button>

        <button
          type="button"
          onClick={onCreateTrip}
          className="flex flex-col items-center justify-center h-full text-[11px] font-medium text-[#E26D5A]"
        >
          <Plus className="w-5 h-5 mb-0.5" aria-hidden="true" />
          <span>Create</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium ${
            route === 'profile'
              ? 'text-[#0E6B74] dark:text-[#7BC4CB]'
              : 'text-[#60717C] dark:text-[#8E9CA5]'
          }`}
        >
          <User className="w-5 h-5 mb-0.5" aria-hidden="true" />
          <span>Profile</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center justify-center h-full text-[11px] font-medium ${
            route === 'home'
              ? 'text-[#0E6B74] dark:text-[#7BC4CB]'
              : 'text-[#60717C] dark:text-[#8E9CA5]'
          }`}
        >
          <Compass className="w-5 h-5 mb-0.5" aria-hidden="true" />
          <span>Home</span>
        </button>
      </nav>
    </div>
  );
}
