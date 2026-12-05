export interface NavItem {
  to: string
  label: string
  icon: string
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Domů', icon: '🏠' },
  { to: '/zahajeni', label: 'Zahájení', icon: '📖' },
  { to: '/puzzly', label: 'Puzzly', icon: '🧩' },
  { to: '/sachovnice', label: 'Šachovnice', icon: '♟️' },
  { to: '/statistiky', label: 'Statistiky', icon: '📊' },
  { to: '/nastaveni', label: 'Nastavení', icon: '⚙️' },
]
