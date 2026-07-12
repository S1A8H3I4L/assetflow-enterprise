import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Boxes, ArrowLeftRight, CalendarClock,
  Wrench, ClipboardCheck, BarChart3, Bell, LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: null },
  { to: '/organization', label: 'Organization Setup', icon: Building2, roles: ['ADMIN'] },
  { to: '/assets', label: 'Assets', icon: Boxes, roles: null },
  { to: '/allocation', label: 'Allocation & Transfer', icon: ArrowLeftRight, roles: null },
  { to: '/booking', label: 'Resource Booking', icon: CalendarClock, roles: null },
  { to: '/maintenance', label: 'Maintenance', icon: Wrench, roles: null },
  { to: '/audit', label: 'Audit', icon: ClipboardCheck, roles: ['ADMIN', 'ASSET_MANAGER'] },
  { to: '/reports', label: 'Reports', icon: BarChart3, roles: null },
  { to: '/notifications', label: 'Notifications', icon: Bell, roles: null },
];

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="w-72 shrink-0 bg-ink text-bone flex flex-col border-r-3 border-ink">
      <div className="px-6 py-6 border-b-3 border-bone/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-violet border-3 border-bone flex items-center justify-center font-display text-sm">AF</div>
          <div>
            <div className="font-display text-xl uppercase leading-none">AssetFlow</div>
            <div className="text-[11px] text-bone/50 font-mono mt-1">v1.0 · ERP</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems
          .filter((item) => !item.roles || item.roles.includes(user?.role))
          .map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 border-3 font-heading text-sm font-semibold uppercase tracking-wide transition-colors ${
                  isActive
                    ? 'bg-violet text-white border-bone shadow-brut-sm'
                    : 'bg-transparent text-bone/80 border-transparent hover:border-bone/30 hover:text-bone'
                }`
              }
            >
              <Icon size={17} strokeWidth={2.5} />
              {label}
            </NavLink>
          ))}
      </nav>

      <div className="px-4 py-4 border-t-3 border-bone/20">
        <div className="brut-badge bg-teal text-ink border-bone mb-3">{user?.role?.replace('_', ' ')}</div>
        <div className="font-heading font-bold text-sm truncate">{user?.name}</div>
        <div className="text-xs text-bone/50 truncate mb-3">{user?.email}</div>
        <button onClick={logout} className="brut-btn-secondary w-full !bg-transparent !text-bone !border-bone/40 hover:!bg-bone/10">
          <LogOut size={15} /> Log out
        </button>
      </div>
    </aside>
  );
}
