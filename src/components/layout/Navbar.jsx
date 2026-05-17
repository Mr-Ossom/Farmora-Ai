import React from 'react';
import { Bell, CloudSun, Search, Menu, Moon, Sun } from 'lucide-react';
import { Input } from '../ui/Input';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

export function Navbar() {
  const { currentUser, userData } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const displayName = userData?.fullName || currentUser?.displayName || 'Farmer';
  const avatarSrc = currentUser?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser?.uid || 'default'}`;
  const planLabel = userData?.plan || 'Free Plan';

  return (
    <nav className="h-20 w-full glass-panel border-b border-white/10 flex items-center justify-between px-6 sticky top-0 z-30">
      {/* Mobile logo */}
      <div className="flex items-center gap-4 lg:hidden">
        <button className="text-white/70 hover:text-white transition-colors">
          <Menu size={24} />
        </button>
        <span className="font-bold text-lg tracking-wider text-white">FARMORA.AI</span>
      </div>

      {/* Search */}
      <div className="hidden md:block w-96">
        <Input icon={Search} placeholder="Search farms, crops, analytics..." className="h-10 rounded-full" />
      </div>

      {/* Right side */}
      <div className="flex items-center gap-5">
        <div className="hidden sm:flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2 rounded-full">
          <CloudSun className="text-brand-400" size={18} />
          <span className="text-sm font-medium text-white/90">Live Weather</span>
        </div>

        <button 
          onClick={toggleTheme}
          className="text-white/70 hover:text-white transition-colors"
          title="Toggle Theme"
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <button className="relative text-white/70 hover:text-white transition-colors">
          <Bell size={20} />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-black" />
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-white/10">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-500 to-blue-500 p-0.5">
            <div className="w-full h-full bg-black rounded-full overflow-hidden">
              <img src={avatarSrc} alt={displayName} className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-white leading-tight">{displayName}</p>
            <p className="text-xs text-white/50">{planLabel}</p>
          </div>
        </div>
      </div>
    </nav>
  );
}
