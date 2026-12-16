interface TopNavProps {
  onOpenAuth: () => void;
  onEnterPreviewDashboard: () => void;
  isSignedIn: boolean;
}

/**
 * Marketing Top Navigation Bar.
 * Follows the strict 3-zone Top Bar Contract:
 * [Brand wordmark] — [4 concise single-line links] — [1 primary CTA]
 */
export function TopNav({
  onOpenAuth,
  onEnterPreviewDashboard,
  isSignedIn,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/90 dark:bg-[#0B1319]/90 backdrop-blur-md border-b border-[#E5E2DC] dark:border-[#1E2E3A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-semibold tracking-tight text-[#172228] dark:text-[#F1EFEA] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6B74]"
        >
          TripTales
        </a>

        {/* Zone 2: 4 concise single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B5B65] dark:text-[#B5C1C9]"
        >
          <a
            href="#features"
            className="hover:text-[#0E6B74] dark:hover:text-[#7BC4CB] transition-colors whitespace-nowrap shrink-0"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="hover:text-[#0E6B74] dark:hover:text-[#7BC4CB] transition-colors whitespace-nowrap shrink-0"
          >
            How It Works
          </a>
          <a
            href="#sample-trips"
            className="hover:text-[#0E6B74] dark:hover:text-[#7BC4CB] transition-colors whitespace-nowrap shrink-0"
          >
            Sample Trips
          </a>
          <button
            type="button"
            onClick={onEnterPreviewDashboard}
            className="hover:text-[#0E6B74] dark:hover:text-[#7BC4CB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Dashboard
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          {isSignedIn ? (
            <button
              type="button"
              onClick={onEnterPreviewDashboard}
              className="min-h-[40px] px-5 py-2 rounded-xl bg-[#0E6B74] hover:bg-[#0A5259] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6B74]"
            >
              Open Dashboard
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="min-h-[40px] px-5 py-2 rounded-xl bg-[#0E6B74] hover:bg-[#0A5259] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6B74]"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
