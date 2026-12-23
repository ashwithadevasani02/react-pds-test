import { NavLink } from 'react-router';
import { ChartIcon, CloseIcon, OrdersIcon, ProductsIcon, SettingsIcon, UsersIcon } from '../ui/icons';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: ChartIcon, end: true },
  { to: '/orders', label: 'Orders', icon: OrdersIcon, end: false },
  { to: '/products', label: 'Products', icon: ProductsIcon, end: false },
  { to: '/customers', label: 'Customers', icon: UsersIcon, end: false },
  { to: '/settings', label: 'Settings', icon: SettingsIcon, end: false },
];

interface SidebarProps {
  id: string;
  /** Only relevant below the `md` breakpoint; on desktop the sidebar is always visible. */
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ id, isOpen, onClose }: SidebarProps) {
  return (
    <>
      {/* Dimmed backdrop behind the mobile drawer. */}
      {isOpen && (
        <div className="fixed inset-0 z-30 bg-gray-950/50 md:hidden" aria-hidden="true" onClick={onClose} />
      )}

      <aside
        id={id}
        aria-label="Sidebar"
        className={`${isOpen ? 'flex' : 'hidden'} fixed inset-y-0 left-0 z-40 w-64 flex-col border-r border-gray-200 bg-white md:sticky md:top-0 md:flex md:h-screen dark:border-gray-800 dark:bg-gray-900`}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <span className="flex items-center gap-2 font-semibold">
            <span
              aria-hidden="true"
              className="grid size-8 place-items-center rounded-lg bg-linear-to-br from-brown-700 to-brown-500 text-white shadow-sm"
            >
              <ChartIcon className="size-5" />
            </span>
            Northwind Admin
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 md:hidden dark:hover:bg-gray-800"
            aria-label="Close navigation"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>

        <nav aria-label="Main" className="flex-1 px-3 py-4">
          <ul className="space-y-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg border-l-4 px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-brown-600 ${
                      isActive
                        ? 'border-brown-600 bg-brown-50 font-semibold text-brown-700 shadow-sm dark:border-brown-400 dark:bg-brown-500/15 dark:text-brown-300'
                        : 'border-transparent text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'
                    }`
                  }
                >
                  <Icon className="size-5" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <p className="px-5 py-4 text-xs text-gray-400 dark:text-gray-500">Demo data · no real backend</p>
      </aside>
    </>
  );
}
