import React, { useState, useEffect } from 'react';
import api from '../services/api'; 
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Filter,
  Search,
  SlidersHorizontal,
  Star,
} from 'lucide-react';

const statusColors = {
  BERHASIL: { bg: '#ECFDF5', color: '#059669' },
  GAGAL: { bg: '#FEF2F2', color: '#DC2626' },
  DIBATALKAN: { bg: '#F1F5F9', color: '#64748B' },
};

const filters = ['Semua Tarif', 'Spesialis Sengketa Medis', 'Rating 4+', 'Tersedia Sekarang', 'Wilayah Jakarta'];

function LawyerRiwayatKasus({ cases, activities, summary, onNavigate, role }) {
  return (
    <div className="page">
      <div className="page-title animate-in">
        <span className="eyebrow">Archive Registry</span>
        <h1>Riwayat Kasus</h1>
        <p>Manajemen data kasus yang telah selesai, dibatalkan, atau diarsipkan dalam sistem MyBiro.</p>
      </div>

      <div className="summary-row animate-in-2">
        {[
          { label: 'Total Kasus', value: summary.total || '0', color: 'var(--text)' },
          { label: 'Aktif', value: summary.active || '0', color: 'var(--primary)' },
          { label: 'Tingkat Sukses', value: summary.successRate || '0%', color: 'var(--success)' },
        ].map((s) => (
          <div key={s.label} className="summary-card">
            <div className="summary-card__value" style={{ color: s.color }}>{s.value}</div>
            <div className="summary-card__label">{s.label}</div>
          </div>
        ))}
      </div>

      <section className="panel table-panel animate-in-3">
        <div className="table-toolbar">
          <div className="toolbar-group">
            {['Semua Kategori', 'Semua Status'].map((f) => (
              <button key={f} className="filter-chip">
                <Filter size={12} /> {f}
              </button>
            ))}
          </div>
          <button className="primary-button small">
            <Download size={13} /> Export Report
          </button>
        </div>

        <div className="cases-table cases-table--head">
          <span>Klien & Kasus</span>
          <span>Tipe Kasus</span>
          <span>Status Akhir</span>
          <span>Tanggal Selesai</span>
          <span></span>
        </div>

        {cases.length === 0 ? (
          <p style={{ padding: '30px', textAlign: 'center', color: 'var(--text-3)' }}>Belum ada riwayat kasus terdokumentasi.</p>
        ) : (
          cases.map((c, i) => (
            <div key={c.id || i} className="cases-table cases-table--row">
              <div className="case-client">
                <div className="case-client__avatar">{i + 1}</div>
                <div>
                  <div className="case-client__name">{c.client_name || 'Klien Umum'}</div>
                  <div className="case-client__meta">#{c.id || i}</div>
                </div>
              </div>
              <div className="case-muted">{c.case_type || 'Konsultasi'}</div>
              <div>
                <span className="table-status" style={statusColors[c.status?.toUpperCase()] || statusColors.DIBATALKAN}>
                  {c.status || 'DIBATALKAN'}
                </span>
              </div>
              <div className="case-muted">
                {c.end_date ? new Date(c.end_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}
              </div>
              <div>
                {/* Menuju rute pratinjau lembar laporan */}
                <button className="ghost-button small" onClick={() => onNavigate(role === 'lawyer' ? 'laporan' : 'report', c.id)}>
                  Lihat Detail
                </button>
              </div>
            </div>
          ))
        )}

        <div className="table-footer">
          <span>Menampilkan 1-{cases.length} dari {summary.total || cases.length} Kasus</span>
          <div className="pagination">
            <button className="page-button"><ChevronLeft size={14} /></button>
            <button className="page-button is-active">1</button>
            <button className="page-button">2</button>
            <button className="page-button">3</button>
            <button className="page-button"><ChevronRight size={14} /></button>
          </div>
        </div>
      </section>

      <section className="archive-banner">
        <div>
          <strong>Ingin tinjau performa tahunan?</strong>
          <p>Unduh laporan lengkap PDF kinerja Anda tahun ini secara gratis.</p>
        </div>
        <button className="banner-button banner-button--light">Unduh Dokumen .PDF</button>
      </section>

      <section className="panel case-activity-panel animate-in-4">
        <div className="panel__header">
          <h3>Aktivitas Terakhir Kasus</h3>
          <button className="text-link">Lihat Semua</button>
        </div>
        <div className="activity-list">
          {activities.length === 0 ? (
            <p style={{ padding: '20px', textAlign: 'center', color: 'var(--text-3)' }}>Tidak ada log aktivitas terbaru.</p>
          ) : (
            activities.map((act, index) => (
              <div key={act.id || index} className="activity-row">
                <div className={`activity-row__icon is-${act.tone || 'blue'}`}>
                  <FileText size={15} />
                </div>
                <div className="activity-row__content">
                  <div>{act.activity_text || act.title}</div>
                  <p>{act.time_label || act.time || 'Baru saja'}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default function RiwayatKasus({ role, onNavigate, historyMode = false }) {
  const [cases, setCases] = useState([]);
  const [activities, setActivities] = useState([]);
  const [summary, setSummary] = useState({ total: '0', active: '0', successRate: '0%' });
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        if (role === 'lawyer' || historyMode) {
          const [resCases, resActivities] = await Promise.all([
            api.get('/cases'),
            api.get('/dashboard/activities').catch(() => ({ data: [] }))
          ]);

          const historyData = resCases.data;
          const rawCases = historyData.cases || historyData.data || (Array.isArray(historyData) ? historyData : []);
          setCases(rawCases);
          
          const total = rawCases.length || 0;
          const success = rawCases.filter(c => c.status?.toUpperCase() === 'BERHASIL').length || 0;
          const rate = total > 0 ? `${Math.round((success / total) * 100)}%` : '0%';
          setSummary({ total: total.toString(), active: total > 0 ? '1' : '0', successRate: rate });
          
          const actData = resActivities.data;
          const rawActs = actData.activities || actData.data || (Array.isArray(actData) ? actData : []);
          setActivities(rawActs);
        // PERBAIKAN:
          } else {
            const resLawyers = await api.get('/lawyers');
            
            // Jika backend membungkusnya dalam objek { success: true, data: [...] }
            if (resLawyers.data && Array.isArray(resLawyers.data.data)) {
              setLawyers(resLawyers.data.data);
            } else if (Array.isArray(resLawyers.data)) {
              setLawyers(resLawyers.data);
            } else {
              setLawyers([]);
            }
          }
      } catch (err) {
        console.error('Gagal mengambil data dari database MySQL:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [role, historyMode]);

  if (loading) return <div className="page text-center" style={{ padding: '40px' }}>Memuat data workspace...</div>;

  if (role === 'lawyer' || historyMode) {
    return (
      <LawyerRiwayatKasus 
        cases={cases} 
        activities={activities} 
        summary={summary} 
        onNavigate={onNavigate} 
        role={role}
      />
    );
  }

  return (
    <div className="page marketplace-page">
      <section className="marketplace-hero animate-in">
        <div className="marketplace-hero__row">
          <div>
            <div className="marketplace-hero__eyebrow">PREMIUM LEGAL NETWORK</div>
            <h1>Temukan Advokat Terbaik & Terpercaya.</h1>
          </div>
          <div className="marketplace-search">
            <Search size={16} color="var(--text-3)" />
            <input placeholder="Cari spesialisasi, nama, atau kasus..." />
            <button className="marketplace-search__button">Cari</button>
          </div>
        </div>
      </section>

      <section className="marketplace-filters animate-in-2">
        {filters.map((item, index) => (
          <button key={item} className={`filter-pill ${index === 0 ? 'is-active' : ''}`}>
            {item}
          </button>
        ))}
        <button className="filter-link">
          <SlidersHorizontal size={14} /> Semua Filter
        </button>
      </section>

      <section className="lawyer-grid animate-in-3">
        {lawyers.length === 0 ? (
          <p style={{ gridColumn: '1/-1', padding: '40px', textAlign: 'center', color: 'var(--text-3)' }}>
            Belum ada data advokat yang tersedia.
          </p>
        ) : (
          lawyers.map((lawyer, index) => {
            const nameParts = lawyer.fullname ? lawyer.fullname.replace('Adv. ', '').split(' ') : ['A', 'D'];
            const initials = ((nameParts[0]?.[0] || '') + (nameParts[1]?.[0] || '')).toUpperCase();

            return (
              <article key={lawyer.id || index} className="lawyer-card">
                <div className={`lawyer-card__photo lawyer-card__photo--${index % 6}`}>
                  <span>{initials || 'ADV'}</span>
                </div>
                <div className="lawyer-card__body">
                  <div className="lawyer-card__field">{lawyer.specialization || 'Umum'}</div>
                  <h3>{lawyer.fullname}</h3>
                  <div className="lawyer-card__meta">
                    <Star size={12} fill="#f6b73c" color="#f6b73c" />
                    <span>{lawyer.rating || '4.5'}</span>
                    <small>({lawyer.experience || '3 Tahun'} Pengalaman)</small>
                  </div>
                </div>
                <div className="lawyer-card__footer">
                  <div>
                    <span>KONSULTASI MULAI</span>
                    <strong>{lawyer.price || 'Rp 150.000'}</strong>
                  </div>
                  <button className="lawyer-card__button" onClick={() => onNavigate('booking', lawyer)}>
                    Lihat Profil
                  </button>
                </div>
              </article>
            );
          })
        )}
      </section>

      <section className="marketplace-pagination animate-in-4">
        <button className="page-button"><ChevronLeft size={14} /></button>
        <button className="page-button is-active">1</button>
        <button className="page-button">2</button>
        <button className="page-button">3</button>
        <span>...</span>
        <button className="page-button"><ChevronRight size={14} /></button>
      </section>
    </div>
  );
}