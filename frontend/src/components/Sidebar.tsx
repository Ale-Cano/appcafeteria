import { NavLink } from 'react-router-dom';
import {
  CalendarDaysIcon,
  HomeIcon,
  TableCellsIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';

type Item = {
  to: string;
  name: string;
  icon: (props: React.SVGProps<SVGSVGElement>) => JSX.Element;
};

const items: Item[] = [
  { to: '/', name: 'Reservas', icon: CalendarDaysIcon },
  { to: '/dashboard', name: 'Dashboard', icon: HomeIcon },
  { to: '/tables', name: 'Mesas', icon: TableCellsIcon },
  { to: '/customers', name: 'Clientes', icon: UsersIcon },
];

export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 w-64 bg-white border-r shadow-sm">
      <div className="h-16 flex items-center px-4 border-b bg-gradient-to-r from-fuchsia-600 to-violet-600 text-white">
        <span className="text-lg font-semibold">Cafetería</span>
      </div>
      <nav className="p-3 space-y-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                isActive
                  ? 'bg-fuchsia-600 text-white'
                  : 'text-fuchsia-700 hover:bg-fuchsia-50'
              }`
            }
            end={item.to === '/'}
          >
            <item.icon className="h-5 w-5" />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
