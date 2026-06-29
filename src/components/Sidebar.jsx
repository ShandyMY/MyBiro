import {
  Bot,
  BriefcaseBusiness,
  CalendarDays,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  Scale,
  Store,
} from 'lucide-react';

const navByRole = {
  lawyer: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'konsultasi', label: 'Ruang Konsultasi', icon: MessageSquareText },
    { id: 'kasus', label: 'Riwayat Kasus', icon: BriefcaseBusiness },
    { id: 'profil', label: 'Profil & Jadwal', icon: CalendarDays },
    { id: 'laporan', label: 'Laporan Kasus', icon: FileText },
  ],
  customer: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'navigator', label: 'AI Navigator', icon: Bot },
    { id: 'checklist', label: 'Checklist', icon: ClipboardList },
    { id: 'marketplace', label: 'Konsultan', icon: Store },
    { id: 'history', label: 'Case History', icon: BriefcaseBusiness },
  ],
};

// Fungsi helper untuk membuat avatar inisial (contoh: "Budi Santoso" -> "BS")
const getInitial = (name) => {
  if (!name) return 'U';
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
};

export default function Sidebar({ active, onNav, role, user, onLogout }) {
  // Ambil menu navigasi sesuai role, jika tidak ditemukan fallback ke array kosong
  const navItems = navByRole[role] || [];

  // Gunakan data user dari database, jika belum ter-load gunakan nilai aman
  const userName = user?.fullname || user?.name || (role === 'lawyer' ? 'Advokat' : 'Klien');
  const userCaption = role === 'lawyer' ? 'Professional Counsel' : 'Customer Account';
  const userAvatar = getInitial(userName);

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <div className="brand-mark">
          <Scale size={15} />
        </div>
        <div className="sidebar__brand-copy">
          <strong>MyBiro</strong>
          <span>THE DIGITAL ARCHITECT</span>
        </div>
      </div>

      <div className="sidebar-profile">
        <div className={`sidebar-profile__avatar sidebar-profile__avatar--${role}`}>
          {userAvatar}
        </div>
        <div>
          <strong>{userName}</strong>
          <span>{userCaption}</span>
        </div>
      </div>

      <nav className="sidebar__nav">
        {navItems.map((item) => {
          const isActive = active === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => onNav(item.id)}
              className={`sidebar__link ${isActive ? 'is-active' : ''}`}
            >
              <Icon size={17} strokeWidth={isActive ? 2.2 : 1.9} />
              <span>{item.label}</span>
              {isActive ? <span className="sidebar__active-bar" aria-hidden="true" /> : null}
            </button>
          );
        })}
      </nav>

      <button className="sidebar__logout" onClick={onLogout}>
        <LogOut size={15} />
        <span>Logout</span>
      </button>
    </aside>
  );
}