import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  FileText,
  Calendar,
  MessageSquare,
  FolderTree,
  Hammer,
  Map,
  TrendingUp,
  Settings,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/clienti', label: 'Clienti', icon: Users },
  { to: '/immobili', label: 'Immobili', icon: Building2 },
  { to: '/contratti', label: 'Contratti', icon: FileText },
  { to: '/calendario', label: 'Calendario', icon: Calendar },
  { to: '/messaggi', label: 'Messaggi', icon: MessageSquare },
  { to: '/cartelle', label: 'Cartelle', icon: FolderTree },
  { to: '/progetti', label: 'Progetti', icon: Hammer },
  { to: '/mappa', label: 'Mappa', icon: Map },
  { to: '/analisi', label: 'Analisi', icon: TrendingUp },
  { to: '/impostazioni', label: 'Impostazioni', icon: Settings },
];

export default function Sidebar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const fullName = user?.user_metadata?.full_name;
  const email = user?.email || '';
  const inizial = (fullName || email)[0]?.toUpperCase() || '?';

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="w-60 shrink-0 bg-card border-r border-border flex flex-col">
      <div className="p-5 border-b border-border flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gold flex items-center justify-center shadow-gold">
          <span className="font-playfair text-white text-base">I</span>
        </div>
        <div className="leading-tight">
          <p className="font-playfair text-base text-foreground">ImmoCRM</p>
          <p className="text-[10px] text-muted-foreground font-inter uppercase tracking-wide">Real Estate</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-inter transition-colors ${
                  isActive
                    ? 'bg-gold-light text-gold font-medium'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border space-y-2">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-9 h-9 rounded-full bg-gold-light flex items-center justify-center text-gold font-playfair text-sm font-semibold">
            {inizial}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-inter font-medium text-foreground truncate">
              {fullName || 'Agente'}
            </p>
            <p className="text-xs text-muted-foreground font-inter truncate">{email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-inter text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Esci</span>
        </button>
      </div>
    </aside>
  );
}
