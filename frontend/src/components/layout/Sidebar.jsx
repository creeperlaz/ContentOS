import { NavLink } from 'react-router-dom';
import { Sun, Archive, Calendar, Zap } from 'lucide-react';

const links = [
  { to: '/',        label: 'Today',     Icon: Sun,      exact: true },
  { to: '/ideas',   label: 'Idea Bank', Icon: Archive },
  { to: '/week',    label: 'This Week', Icon: Calendar },
  { to: '/generate',label: 'Generate',  Icon: Zap },
];

export default function Sidebar() {
  return (
    <aside className="w-56 bg-[#111111] border-r border-white/5 flex flex-col shrink-0">
      <div className="px-5 py-6 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-brand-500 rounded-lg flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-bold tracking-tight text-white">ContentOS</span>
        </div>
        <p className="text-xs text-white/30 mt-1.5">Agency Growth Content</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map(({ to, label, Icon, exact }) => (
          <NavLink key={to} to={to} end={exact}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
                  : 'text-white/40 hover:bg-white/5 hover:text-white/80'
              }`
            }
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
