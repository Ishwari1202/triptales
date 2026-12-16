import { Moon, Sun } from 'lucide-react';

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
  showLabel?: boolean;
}

export function ThemeToggle({ isDark, onToggle, showLabel = false }: ThemeToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="inline-flex items-center justify-center gap-2 min-h-[40px] px-3 py-2 rounded-xl border border-[#E5E2DC] dark:border-[#24343F] bg-white dark:bg-[#131F28] text-[#354650] dark:text-[#C9D3D9] hover:border-[#0E6B74] dark:hover:border-[#53B5BE] transition-colors text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6B74]"
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 text-[#E26D5A]" aria-hidden="true" />
          {showLabel && <span>Light theme</span>}
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-[#0E6B74]" aria-hidden="true" />
          {showLabel && <span>Dark theme</span>}
        </>
      )}
    </button>
  );
}
