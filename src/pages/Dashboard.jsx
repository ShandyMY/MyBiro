import React, { useState, useEffect } from 'react';
import api from '../services/api'; // <-- PERBAIKAN: Import instance Axios custom kamu
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Bot,
  BriefcaseBusiness,
  CalendarRange,
  CheckCheck,
  Clock3,
  FileText,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Wallet,
  Scale,
} from 'lucide-react';

const accentMap = {
  blue: 'is-blue',
  amber: 'is-amber',
  green: 'is-green',
  indigo: 'is-indigo',
  rose: 'is-rose',
};

const quickLinks = [
  { title: 'Ruang Konsultasi', caption: 'Buka sesi aktif dengan klien', icon: Scale, primary: true, target: 'konsultasi' },
  { title: 'Lihat Kasus Terbaru', caption: 'Tinjau dokumen masuk hari ini', icon: CalendarRange, target: 'kasus' },
];

const featureCards = [
  { key: 'navigator', title: 'AI Navigator', body: 'Dapatkan konsultasi hukum instan dan panduan awal untuk memahami kasus Anda.', cta: 'Mulai Chat', icon: Bot, accent: 'teal' },
  { key: 'checklist', title: 'Checklist Dokumen', body: 'Kelengkapan berkas administrasi Anda untuk kasus "Sengketa Properti A1".', cta: 'Lihat Berkas', icon: CheckCheck, accent: 'mint', progress: 65 },
  { key: 'marketplace', title: 'Marketplace Pengacara', body: 'Temukan pengacara berlisensi dan berpengalaman yang sesuai dengan kebutuhan Anda.', cta: 'Cari Advokat', icon: Store, accent: 'gray' },
];

function StatCard({ label, value, icon: Icon, accent, delay }) {
  return (
    <div className={`metric-card animate-in-${delay}`}>
      <div className="metric-card__head">
        <span>{label}</span>
        <div className={`metric-card__icon ${accentMap[accent] || 'is-blue'}`}>
          <Icon size={16} />
        </div>
      </div>
      <div className="metric-card__value">{value}</div>
    </div>
  );
}

// ------------------------------------
// LAWYER DASHBOARD COMPONENT
// ------------------------------------
function LawyerDashboard({ onNavigate, stats, activities, user }) {
  const iconMap = { BriefcaseBusiness, Clock3, BadgeCheck, Wallet, FileText, CheckCheck };
  const firstName = user?.fullname ? user.fullname.split(' ')[0] : 'Advokat';

  return (
    <div className="page dashboard-page">
      <section className="welcome-section animate-in" style={{ marginBottom: '24px' }}>
        <div>
          <div className="welcome-section__eyebrow">LAWYER WORKSPACE</div>
          <h1>Selamat Datang Kembali, {firstName}.</h1>
        </div>
      </section>

      <div className="metrics-grid">
        {stats.map((s, i) => {
          const IconComponent = iconMap[s.icon] || BriefcaseBusiness;
          return <StatCard key={s.label} label={s.label} value={s.value} icon={IconComponent} accent={s.accent || 'blue'} delay={i + 1} />;
        })}
      </div>

      <div className="dashboard-grid">
        <section className="panel animate-in-3">
          <div className="panel__header">
            <h3>Aktivitas Terbaru</h3>
            <button className="text-link">
              Lihat Semua <ArrowRight size={12} />
            </button>
          </div>
          <div className="activity-list">
            {activities.length === 0 ? (
              <p style={{ padding: '20px', color: 'var(--text-3)', textAlign: 'center' }}>Belum ada aktivitas terekam.</p>
            ) : (
              activities.map((a, i) => {
                const IconComponent = iconMap[a.icon] || FileText;
                return (
                  <div key={i} className="activity-row">
                    <div className={`activity-row__icon ${accentMap[a.tone] || 'is-indigo'}`}>
                      <IconComponent size={16} />
                    </div>
                    <div className="activity-row__content">
                      <div>{a.title || a.activity_text}</div>
                      <p>{a.detail || 'Tidak ada detail tambahan'}</p>
                    </div>
                    <span>{a.time || a.time_label || 'Baru saja'}</span>
                  </div>
                );
              })
            )}
          </div>
          <div className="quick-link-grid">
            {quickLinks.map((link) => (
              <button
                key={link.title}
                className={`quick-link ${link.primary ? 'quick-link--primary' : ''}`}
                onClick={() => onNavigate(link.target)}
              >
                <link.icon size={16} />
                <div>
                  <strong>{link.title}</strong>
                  <span>{link.caption}</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="panel panel--stacked animate-in-4">
          <div className="panel__header">
            <h3>Insight & Statistik</h3>
            <span className="status-pill">98%</span>
          </div>
          <div className="insight-top">
            <div className="insight-gauge">
              <div className="insight-gauge__ring">
                <span>98%</span>
              </div>
              <div>
                <strong>Tingkat Keberhasilan</strong>
                <p>Naik 2.4% dari pekan lalu</p>
              </div>
            </div>
            <div className="mini-chart">
              {[40, 60, 50, 80, 70, 90, 75].map((h, i) => (
                <div key={i} className={`mini-chart__bar ${i === 5 ? 'is-highlight' : ''}`} style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
          <div className="weekly-chart">
            <div className="weekly-chart__label">Jumlah Kasus per Minggu</div>
            {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d, i) => (
              <div key={d} className="weekly-chart__item">
                <div className={`weekly-chart__column ${i === 3 ? 'is-current' : ''}`} style={{ height: [30, 45, 25, 55, 40, 20][i] }} />
                <span>{d}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

// ------------------------------------
// CUSTOMER DASHBOARD COMPONENT
// ------------------------------------
function CustomerDashboard({ onNavigate, histories, user }) {
  const iconMap = { BriefcaseBusiness, ShieldCheck, Clock3 };
  const firstName = user?.fullname ? user.fullname.split(' ')[0] : 'Klien';

  return (
    <div className="page customer-dashboard">
      <section className="welcome-section animate-in">
        <div>
          <div className="welcome-section__eyebrow">HALO, {firstName.toUpperCase()} 👋</div>
          <h1>Mulai dari AI, lengkapi dokumen, lalu booking konsultan tepercaya.</h1>
        </div>
      </section>

      <section className="feature-grid animate-in-2">
        {featureCards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.key} className={`feature-card feature-card--${card.accent}`}>
              <div className="feature-card__icon">
                <Icon size={22} />
              </div>
              <div className="feature-card__content">
                <h3>{card.title}</h3>
                <p>{card.body}</p>
              </div>
              {typeof card.progress === 'number' ? (
                <div className="feature-card__progress">
                  <div className="feature-card__progress-label">
                    <span>PROGRESS</span>
                    <strong>{card.progress}%</strong>
                  </div>
                  <div className="progress-bar">
                    <span style={{ width: `${card.progress}%` }} />
                  </div>
                </div>
              ) : null}
              <button className={`feature-card__button ${card.key === 'marketplace' ? 'is-primary' : ''}`} onClick={() => onNavigate(card.key === 'marketplace' ? 'marketplace' : card.key)}>
                {card.cta}
              </button>
            </article>
          );
        })}
      </section>

      <section className="history-section panel animate-in-3">
        <div className="panel__header">
          <h3>Riwayat Kasus Anda</h3>
          <button className="text-link" onClick={() => onNavigate('history')}>
            Lihat Semua <ArrowRight size={12} />
          </button>
        </div>

        <div className="history-list">
          {histories.length === 0 ? (
            <p style={{ padding: '24px', color: 'var(--text-3)', textAlign: 'center' }}>Tidak ada riwayat konsultasi aktif.</p>
          ) : (
            histories.map((item, i) => {
              const IconComponent = iconMap[item.icon] || BriefcaseBusiness;
              return (
                <button key={i} className="history-row" onClick={() => onNavigate('history')}>
                  <div className="history-row__icon">
                    <IconComponent size={16} />
                  </div>
                  <div className="history-row__copy">
                    <strong>{item.title}</strong>
                    <span>{item.time}</span>
                  </div>
                  <div className={`history-row__status history-row__status--${item.status ? item.status.toLowerCase() : 'pending'}`}>
                    {item.status || 'Pending'}
                  </div>
                </button>
              );
            })
          )
          }
        </div>
      </section>
    </div>
  );
}

// ------------------------------------
// MAIN EXPORT COMPONENT
// ------------------------------------
export default function Dashboard({ onNavigate, role, user }) {
  const [stats, setStats] = useState([]);
  const [activities, setActivities] = useState([]);
  const [histories, setHistories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        if (role === 'lawyer') {
          // PERBAIKAN: Gunakan Axios api.get() untuk langsung memanggil backend
          const [statsRes, activitiesRes] = await Promise.all([
            api.get('/dashboard/stats'),
            api.get('/dashboard/activities')
          ]);

          const statsData = statsRes.data;
          const activitiesData = activitiesRes.data;

          setStats(statsData.stats || statsData.data || []);
          setActivities(activitiesData.activities || activitiesData.data || []);
        } else {
        // Sisi Customer: Ambil riwayat ringkas konsultasi mereka jika ada
        try {
          const historyRes = await api.get('/cases'); // <-- Ganti menjadi ini
          const historyData = historyRes.data;
          
          // Sesuaikan mapping data jika struktur datanya berupa array langsung atau object
          const rawHistories = historyData.cases || historyData.data || (Array.isArray(historyData) ? historyData : []);
          setHistories(rawHistories);
        } catch (e) {
          setHistories([]); 
        }
      }
      } catch (error) {
        console.error("Gagal memuat data dari MySQL via Axios:", error);
        setDefaultFallbacks();
      } finally {
        setLoading(false);
      }
    };

    const setDefaultFallbacks = () => {
      setStats([
        { label: 'Konsultasi Aktif', value: '0', icon: 'BriefcaseBusiness', accent: 'blue' },
        { label: 'Kasus Menunggu', value: '0', icon: 'Clock3', accent: 'amber' },
        { label: 'Kasus Selesai', value: '0', icon: 'BadgeCheck', accent: 'green' },
        { label: 'Total Pendapatan', value: 'Rp 0', icon: 'Wallet', accent: 'indigo' },
      ]);
      setActivities([]);
      setHistories([]);
    };

    fetchDashboardData();
  }, [role]);

  if (loading) {
    return <div className="page text-center" style={{ padding: '40px' }}>Memuat data workspace...</div>;
  }

  if (role === 'lawyer') {
    return <LawyerDashboard onNavigate={onNavigate} stats={stats} activities={activities} user={user} />;
  }

  return <CustomerDashboard onNavigate={onNavigate} histories={histories} user={user} />;
}