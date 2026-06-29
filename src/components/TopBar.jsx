import { Bell, MessageSquare, Moon, Sun, Search } from 'lucide-react';
import { useTheme } from '../contexts/useTheme';

export default function TopBar({ searchPlaceholder, actionLabel, role, user }) {
  const { isDark, toggleTheme } = useTheme();

  // Dapatkan huruf pertama nama user dari database
  const userInitial = user?.fullname ? user.fullname[0].toUpperCase() : (role === 'lawyer' ? 'L' : 'C');

  return (
    <header className="topbar">
      <div className="topbar__spacer" />

      <div className="topbar__search">
        <Search size={14} color="var(--text-3)" />
        <input placeholder={searchPlaceholder} className="topbar__input" />
      </div>

      <div className="topbar__actions">
        <button className="icon-button">
          <Bell size={16} color="var(--text-2)" />
        </button>
        <button className="icon-button" onClick={toggleTheme}>
          {isDark ? <Sun size={16} color="var(--text-2)" /> : <Moon size={16} color="var(--text-2)" />}
        </button>
        <button className="icon-button">
          <MessageSquare size={16} color="var(--text-2)" />
        </button>
        
        {/* PERBAIKAN: Menampilkan inisial nama asli user login */}
        <div className="topbar__avatar">{userInitial}</div>
      </div>

      {actionLabel ? <div className="topbar__context">{actionLabel}</div> : null}
    </header>
  );
}