import { NavLink, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { cn } from '../../lib/utils';
import { authService } from '../../services/authService';
import { 
  LayoutDashboard, 
  Map,
  Sprout, 
  CloudRain, 
  TrendingUp, 
  LineChart, 
  BookOpen, 
  MessageSquare, 
  Settings,
  LogOut
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Farm Manager', path: '/farms', icon: Map },
  { name: 'Disease Detector', path: '/disease-detector', icon: Sprout },
  { name: 'Weather Risk', path: '/weather', icon: CloudRain },
  { name: 'Market Price', path: '/market', icon: TrendingUp },
  { name: 'Yield Prediction', path: '/yield', icon: LineChart },
  { name: 'Smart Logbook', path: '/logbook', icon: BookOpen },
  { name: 'AI Agronomist', path: '/ai-agronomist', icon: MessageSquare },
];

export function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authService.logout();
      navigate('/login');
    } catch {
      toast.error("Failed to log out");
    }
  };

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 glass-panel border-r border-white/10 hidden lg:flex flex-col z-40">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-white tracking-wider flex items-center gap-2">
          <Sprout className="text-brand-500" size={28} />
          FARMORA<span className="text-brand-500">.AI</span>
        </h1>
      </div>
      
      <div className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group",
              isActive 
                ? "bg-brand-500/10 text-brand-400 neon-border" 
                : "text-white/60 hover:text-white hover:bg-white/5"
            )}
          >
            <item.icon size={20} className="transition-transform group-hover:scale-110" />
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </div>

      <div className="p-4 mt-auto border-t border-white/10">
        <NavLink
          to="/settings"
          className={({ isActive }) => cn(
            "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group mb-2",
            isActive 
              ? "bg-brand-500/10 text-brand-400 neon-border" 
              : "text-white/60 hover:text-white hover:bg-white/5"
          )}
        >
          <Settings size={20} />
          <span className="font-medium">Settings</span>
        </NavLink>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group text-red-400/80 hover:text-red-400 hover:bg-red-500/10"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}
