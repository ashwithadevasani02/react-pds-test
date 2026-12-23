import { useTheme } from '../../context/theme';
import { MenuIcon, MoonIcon, SunIcon } from '../ui/icons';

interface HeaderProps {
  sidebarId: string;
  isSidebarOpen: boolean;
  onMenuClick: () => void;
}

export function Header({ sidebarId, isSidebarOpen, onMenuClick }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-gray-200 bg-white/80 px-4 backdrop-blur sm:px-6 dark:border-gray-800 dark:bg-gray-900/80">
      <button
        type="button"
        onClick={onMenuClick}
        className="rounded-md p-2 text-gray-600 hover:bg-gray-100 md:hidden dark:text-gray-300 dark:hover:bg-gray-800"
        aria-label="Open navigation"
        aria-controls={sidebarId}
        aria-expanded={isSidebarOpen}
      >
        <MenuIcon className="size-5" />
      </button>

      <div className="hidden sm:block">
        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Welcome back, Alex</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">Here&apos;s what&apos;s happening in your store today.</p>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-md p-2 text-gray-600 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-brown-600 dark:text-gray-300 dark:hover:bg-gray-800"
          aria-label={`Switch to ${nextTheme} theme`}
          title={`Switch to ${nextTheme} theme`}
        >
          {theme === 'dark' ? <SunIcon className="size-5" /> : <MoonIcon className="size-5" />}
        </button>
        <div
          aria-hidden="true"
          className="grid size-9 place-items-center rounded-full bg-linear-to-br from-brown-700 to-brown-500 text-sm font-semibold text-white shadow-sm ring-2 ring-white dark:ring-gray-900"
        >
          AM
        </div>
      </div>
    </header>
  );
}
