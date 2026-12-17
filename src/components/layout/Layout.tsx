import { Suspense, useEffect, useState } from 'react';
import { Outlet } from 'react-router';
import { LoadingState } from '../ui/LoadingState';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

const SIDEBAR_ID = 'app-sidebar';

export function Layout() {
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  // Let keyboard users close the mobile drawer with Escape.
  useEffect(() => {
    if (!isSidebarOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSidebarOpen]);

  return (
    <div className="flex min-h-screen">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-purple-600 focus:px-4 focus:py-2 focus:text-white"
        onClick={(event) => {
          // With HashRouter a plain "#id" link would change the route, so move focus manually.
          event.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
        Skip to content
      </a>

      <Sidebar id={SIDEBAR_ID} isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          sidebarId={SIDEBAR_ID}
          isSidebarOpen={isSidebarOpen}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main id="main-content" tabIndex={-1} className="flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            {/* Pages are lazy-loaded; the sidebar and header stay visible meanwhile. */}
            <Suspense fallback={<LoadingState />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
