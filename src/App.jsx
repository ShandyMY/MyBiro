import { useState } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Dashboard from './pages/Dashboard';
import RiwayatKasus from './pages/RiwayatKasus';
import ProfilJadwal from './pages/ProfilJadwal';
import RuangKonsultasi from './pages/RuangKonsultasi';
import LoginSelection from './pages/LoginSelection';
import BookingFlow from './pages/BookingFlow';
import ReportDetail from './pages/ReportDetail';
import { ThemeProvider } from './contexts/ThemeContext';
import './index.css';

export default function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const role = user?.role;
  const [page, setPage] = useState('dashboard');
  const [selectedCaseId, setSelectedCaseId] = useState(null); 
  const [selectedLawyer, setSelectedLawyer] = useState(null);

  const pageMeta = {
    lawyer: {
      dashboard: { searchPlaceholder: 'Cari nomor kasus atau klien...', actionLabel: 'Lawyer Workspace' },
      kasus: { searchPlaceholder: 'Cari kasus, klien, atau dokumen...', actionLabel: 'Riwayat Kasus' },
      profil: { searchPlaceholder: 'Cari kasus atau dokumen...', actionLabel: 'Profil & Jadwal' },
      konsultasi: { searchPlaceholder: 'Cari klien atau nomor kasus...', actionLabel: 'Ruang Konsultasi' },
      laporan: { searchPlaceholder: 'Cari laporan, pasien, atau nomor kasus...', actionLabel: 'Laporan Kasus' },
    },
    customer: {
      dashboard: { searchPlaceholder: 'Search regulations...', actionLabel: 'Customer Workspace' },
      navigator: { searchPlaceholder: 'Search regulations...', actionLabel: 'AI Navigator' },
      checklist: { searchPlaceholder: 'Search regulations...', actionLabel: 'Checklist' },
      marketplace: { searchPlaceholder: 'Cari spesialisasi, nama, atau kasus...', actionLabel: 'Marketplace' },
      history: { searchPlaceholder: 'Cari kasus, dokumen, atau percakapan...', actionLabel: 'Case History' },
      booking: { searchPlaceholder: 'Cari jadwal atau konsultan...', actionLabel: 'Pilih Jadwal' },
      payment: { searchPlaceholder: 'Cari metode pembayaran...', actionLabel: 'Secure Checkout' },
      report: { searchPlaceholder: 'Cari dokumen laporan...', actionLabel: 'Detail Laporan' },
    },
  };

  const handleLogin = (userData) => {
    setUser(userData);
    setPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setPage('dashboard');
  };

  const navActive = {
    booking: 'marketplace',
    payment: 'marketplace',
    report: role === 'lawyer' ? 'laporan' : 'history',
  }[page] || page;

  if (!user) {
    return (
      <ThemeProvider>
        <LoginSelection onLogin={handleLogin} />
      </ThemeProvider>
    );
  }

  const navigate = (nextPage, payload = null) => {
    setPage(nextPage);
    if (payload !== null) {
      // Kalau payload berupa object, berarti ini data pengacara yang dipilih (dari marketplace)
      if (typeof payload === 'object') {
        setSelectedLawyer(payload);
      } else {
        setSelectedCaseId(payload);
      }
    }
  };

  const renderPage = () => {
    if (role === 'lawyer') {
      switch (page) {
        case 'dashboard':
          return <Dashboard role={role} user={user} onNavigate={navigate} />;
        case 'kasus':
          return <RiwayatKasus role={role} user={user} onNavigate={navigate} />;
        case 'profil':
          return <ProfilJadwal role={role} user={user} />;
        case 'konsultasi':
          return <RuangKonsultasi role={role} user={user} />;
        case 'laporan':
          return <ReportDetail role={role} caseId={selectedCaseId} onNavigate={navigate} />;
        default:
          return <Dashboard role={role} user={user} onNavigate={navigate} />;
      }
    }

    // Role: Customer
    switch (page) {
      case 'dashboard':
        return <Dashboard role={role} user={user} onNavigate={navigate} />;
      case 'navigator':
        return <RuangKonsultasi role={role} user={user} onNavigate={navigate} />;
      case 'checklist':
        return <ProfilJadwal role={role} user={user} />;
      case 'marketplace':
        return <RiwayatKasus role={role} user={user} historyMode={false} onNavigate={navigate} />;
      case 'history':
        return <RiwayatKasus role={role} user={user} historyMode={true} onNavigate={navigate} />;
      case 'booking':
        return <BookingFlow step="booking" user={user} onNavigate={navigate} selectedLawyer={selectedLawyer} />;
      case 'payment':
        return <BookingFlow step="payment" user={user} onNavigate={navigate} selectedLawyer={selectedLawyer} />;
      case 'report':
        return <ReportDetail role={role} caseId={selectedCaseId} onNavigate={navigate} />;
      default:
        return <Dashboard role={role} user={user} onNavigate={navigate} />;
    }
  };

  const currentMeta = pageMeta[role]?.[page] || pageMeta[role]?.dashboard || { searchPlaceholder: 'Cari...', actionLabel: 'Workspace' };

  return (
    <ThemeProvider>
      <div className="app-shell">
        <Sidebar
          active={navActive}
          onNav={navigate}
          role={role}
          user={user}
          onLogout={handleLogout}
        />

        <div className="app-main">
          <TopBar
            searchPlaceholder={currentMeta.searchPlaceholder}
            actionLabel={currentMeta.actionLabel}
            role={role}
            user={user}
          />

          <main className={`page-scroll ${role === 'customer' && page === 'navigator' ? 'page-scroll--navigator' : ''}`}>
            {renderPage()}
          </main>
        </div>
      </div>
    </ThemeProvider>
  );
}