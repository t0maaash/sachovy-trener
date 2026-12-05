import { NavLink, Outlet } from 'react-router-dom'
import { NAV_ITEMS } from './nav'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-lime-700 text-white'
      : 'text-stone-700 hover:bg-stone-200 dark:text-stone-300 dark:hover:bg-stone-800'
  }`

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Boční panel na počítači */}
      <aside className="hidden w-56 shrink-0 border-r border-stone-200 p-4 md:block dark:border-stone-800">
        <div className="mb-6 flex items-center gap-2 px-2 text-lg font-bold">
          <span aria-hidden>♞</span> Šachový trenér
        </div>
        <nav aria-label="Hlavní navigace" className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
              <span aria-hidden>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-4 pb-24 md:p-8">
        <Outlet />
      </main>

      {/* Spodní lišta na mobilu */}
      <nav
        aria-label="Mobilní navigace"
        className="fixed inset-x-0 bottom-0 flex justify-around border-t border-stone-200 bg-stone-100 py-1 md:hidden dark:border-stone-800 dark:bg-stone-900"
      >
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center px-2 py-1 text-[11px] ${
                isActive ? 'text-lime-700 dark:text-lime-400' : 'text-stone-500'
              }`
            }
          >
            <span aria-hidden className="text-lg">
              {item.icon}
            </span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
