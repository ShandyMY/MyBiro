import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api'; 
import { Camera, Check, ChevronDown, CircleAlert, Edit2, Eye, Save, Star, Upload, RefreshCw } from 'lucide-react';

function Toggle({ active, onChange }) {
  return (
    <button onClick={onChange} className={`switch ${active ? 'is-on' : ''}`} aria-label="toggle">
      <span />
    </button>
  );
}

// -------------------------------------------------------------
// SISI LAWYER: PROFIL & JADWAL OPERASIONAL
// -------------------------------------------------------------
function LawyerProfilJadwal({ profileData, scheduleData, onSaveProfile, onSaveSchedule }) {
  const defaultProfile = {
    fullname: 'Nama Advokat',
    specialization: 'Spesialis Hukum',
    experience: '0 Tahun Pengalaman',
    price: 0,
    rating: 5.0,
    bio: 'Deskripsi profil/biografi belum diisi.',
    is_active: 1,
    ...profileData
  };

  const safeScheduleInput = Array.isArray(scheduleData) ? scheduleData : [];

  const defaultSchedule = safeScheduleInput.length > 0 ? safeScheduleInput : [
    { day_name: 'Senin', is_active: 1, start_time: '09:00:00', end_time: '17:00:00' },
    { day_name: 'Selasa', is_active: 1, start_time: '09:00:00', end_time: '17:00:00' },
    { day_name: 'Rabu', is_active: 1, start_time: '09:00:00', end_time: '17:00:00' },
    { day_name: 'Kamis', is_active: 1, start_time: '09:00:00', end_time: '17:00:00' },
    { day_name: 'Jumat', is_active: 1, start_time: '09:00:00', end_time: '17:00:00' }
  ];

  const [profile, setProfile] = useState(defaultProfile);
  const [days, setDays] = useState(defaultSchedule);
  const [editingProfile, setEditingProfile] = useState(false);

  useEffect(() => {
    if (profileData) setProfile(prev => ({ ...prev, ...profileData }));
  }, [profileData]);

  useEffect(() => {
    if (scheduleData) {
      if (Array.isArray(scheduleData) && scheduleData.length > 0) {
        setDays(scheduleData);
      } else if (scheduleData.data && Array.isArray(scheduleData.data)) {
        setDays(scheduleData.data);
      }
    }
  }, [scheduleData]);

  const toggleDay = (index) => {
    setDays((prev) =>
      Array.isArray(prev) ? prev.map((item, idx) => (idx === index ? { ...item, is_active: item.is_active === 1 ? 0 : 1 } : item)) : []
    );
  };

  const handleStatusToggle = () => {
    setProfile((prev) => ({ ...prev, is_active: prev.is_active === 1 ? 0 : 1 }));
  };

  const handleInputChange = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="profile-layout">
      {/* PANEL PROFIL UTAMA (SISI KIRI) */}
      <section className="panel profile-card animate-in-2">
        <div className="panel__header" style={{ marginBottom: '15px' }}>
          <h3>Identitas Profesional</h3>
          <button onClick={() => setEditingProfile(!editingProfile)} className="ghost-button small">
            {editingProfile ? <><Save size={12} /> Selesai Mengedit</> : <><Edit2 size={12} /> Edit Profil</>}
          </button>
        </div>

        <div className="profile-card__top">
          <div className="profile-portrait">
            <div className="profile-portrait__photo">
              <Camera size={18} />
            </div>
            <button className="profile-portrait__badge">
              <Camera size={12} />
            </button>
          </div>
          
          <div className="profile-card__meta" style={{ width: '100%' }}>
            {editingProfile ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                <input 
                  type="text" 
                  placeholder="Nama Lengkap"
                  value={profile.fullname} 
                  onChange={(e) => handleInputChange('fullname', e.target.value)}
                  className="fee-input"
                  style={{ width: '100%', fontSize: '16px', fontWeight: 'bold' }}
                />
                <input 
                  type="text" 
                  placeholder="Spesialisasi"
                  value={profile.specialization} 
                  onChange={(e) => handleInputChange('specialization', e.target.value)}
                  className="fee-input"
                  style={{ width: '100%' }}
                />
                <input 
                  type="text" 
                  placeholder="Pengalaman"
                  value={profile.experience} 
                  onChange={(e) => handleInputChange('experience', e.target.value)}
                  className="fee-input"
                  style={{ width: '100%' }}
                />
              </div>
            ) : (
              <>
                <div className="profile-card__name">{profile.fullname}</div>
                <div className="profile-card__specialty" style={{ color: 'var(--primary-color)', fontWeight: '500' }}>
                  {profile.specialization}
                </div>
                <div style={{ fontSize: '13px', color: '#666' }}>{profile.experience}</div>
              </>
            )}
            
            <div className="profile-card__status" style={{ marginTop: '10px' }}>
              <span>Status Aktif Menerima Klien</span>
              <Toggle active={profile.is_active === 1} onChange={handleStatusToggle} />
            </div>
          </div>
        </div>

        <div style={{ marginTop: '15px' }}>
          <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#555' }}>Biografi Ringkas</label>
          {editingProfile ? (
            <textarea 
              value={profile.bio} 
              onChange={(e) => handleInputChange('bio', e.target.value)}
              className="fee-input"
              rows={4}
              style={{ width: '100%', marginTop: '5px', fontFamily: 'inherit', resize: 'vertical' }}
              placeholder="Ceritakan rekam jejak penanganan kasus hukum Anda..."
            />
          ) : (
            <p className="profile-card__bio" style={{ marginTop: '5px' }}>{profile.bio}</p>
          )}
        </div>

        <div className="profile-score" style={{ marginTop: '20px' }}>
          <div>
            <div className="profile-score__value">98%</div>
            <div className="profile-score__label">Tingkat kepuasan</div>
          </div>
          <div className="profile-score__rating">
            <Star size={15} fill="#f8b94f" color="#f8b94f" />
            <span>{Number(profile.rating || 5.0).toFixed(1)}</span>
            <small>Rating Aplikasi</small>
          </div>
        </div>
      </section>

      {/* PANEL BIAYA & JADWAL (SISI KANAN) */}
      <div className="profile-side">
        <section className="panel fee-panel animate-in-3">
          <div className="panel__header">
            <h3>Tarif Konsultasi</h3>
          </div>
          <div className="fee-list">
            <div className="fee-item">
              <span>Biaya Konsultasi per Jam (Rp)</span>
              <input 
                type="number" 
                value={profile.price || 0} 
                onChange={(e) => handleInputChange('price', e.target.value)}
                className="fee-input"
                style={{ textAlign: 'right', fontWeight: 'bold', width: '120px' }}
              />
            </div>
          </div>
          <button className="primary-button" style={{ marginTop: '15px' }} onClick={() => onSaveProfile(profile)}>
            Simpan Perubahan Profil & Tarif
          </button>
        </section>

        <section className="panel schedule-panel animate-in-4">
          <div className="panel__header">
            <div>
              <h3>Jadwal Operasional Mingguan</h3>
              <p className="panel__caption">Atur ketersediaan waktu untuk mengunci sesi temu.</p>
            </div>
          </div>
          <div className="schedule-table">
            <div className="schedule-table__head">
              <span>Hari</span>
              <span>Status</span>
              <span>Jam Mulai</span>
              <span>Jam Selesai</span>
            </div>
            {(Array.isArray(days) ? days : []).map((d, i) => (
              <div key={d.day_name} className={`schedule-row ${d.is_active === 1 ? 'is-active' : 'is-disabled'}`}>
                <span className="schedule-row__day">{d.day_name}</span>
                <Toggle active={d.is_active === 1} onChange={() => toggleDay(i)} />
                <span>{d.start_time ? d.start_time.substring(0, 5) : '09:00'} AM</span>
                <span>{d.end_time ? d.end_time.substring(0, 5) : '17:00'} PM</span>
              </div>
            ))}
          </div>
          <div className="schedule-actions">
            <button className="primary-button small" onClick={() => onSaveSchedule(days)}>
              Simpan Konfigurasi Jadwal
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// MAIN COMPONENT EXPORT (SISI USER/CLIENT)
// -------------------------------------------------------------
export default function ProfilJadwal({ role }) {
  const [profileData, setProfileData] = useState(null);
  const [scheduleData, setScheduleData] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [claimTypes] = useState(['Klaim BPJS Kesehatan', 'Klaim Asuransi Swasta']);
  const [activeTab, setActiveTab] = useState('Klaim Asuransi Swasta');
  const [loading, setLoading] = useState(true);

  // State baru untuk penanganan Dropdown Tindakan Medis
  const [showTindakanDropdown, setShowTindakanDropdown] = useState(false);
  const [selectedTindakan, setSelectedTindakan] = useState('Persalinan / Melahirkan');
  const tindakanOptions = [
    'Persalinan / Melahirkan',
    'Operasi Bedah Mayor',
    'Rawat Inap Penyakit Dalam',
    'Tindakan Gawat Darurat (IGD)'
  ];

  const fileInputRefs = useRef({});

  const mockDocuments = [
    { id: 1, document_name: 'Kartu Tanda Penduduk (KTP)', status: 'WAJIB', is_uploaded: 0, is_focus: 1 },
    { id: 2, document_name: 'Kartu Keluarga (KK)', status: 'WAJIB', is_uploaded: 0, is_focus: 0 },
    { id: 3, document_name: 'Surat Rujukan Faskes 1', status: 'WAJIB', is_uploaded: 0, is_focus: 0 }
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        if (role === 'lawyer') {
          const [resProfile, resSchedule] = await Promise.all([
            api.get('/lawyers/profile'),
            api.get('/lawyers/schedule')
          ]);
          
          if (resProfile.data) setProfileData(resProfile.data);
          if (resSchedule.data) {
            setScheduleData(Array.isArray(resSchedule.data) ? resSchedule.data : resSchedule.data.data || []);
          }
        } else {
          const resDocs = await api.get('/client/documents', {
            params: { type: activeTab, tindakan: selectedTindakan }
          });
          if (resDocs.data && Array.isArray(resDocs.data)) {
            setDocuments(resDocs.data);
          } else {
            setDocuments(mockDocuments);
          }
        }
      } catch (err) {
        console.error('Koneksi terputus, memuat fallback data:', err);
        if (role !== 'lawyer') setDocuments(mockDocuments);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [role, activeTab, selectedTindakan]);

  const handleSaveProfile = async (updatedProfile) => {
    try {
      await api.put('/lawyers/profile/update', updatedProfile);
      alert('Profil, keahlian khusus, & tarif jasa Anda berhasil disimpan!');
    } catch (err) {
      console.error('Gagal memperbarui profil:', err);
      alert('Gagal menyimpan profil.');
    }
  };

  const handleSaveSchedule = async (updatedSchedule) => {
    try {
      await api.post('/lawyers/schedule/update', { schedule: updatedSchedule });
      alert('Aksesibilitas waktu operasional berhasil diperbarui!');
    } catch (err) {
      console.error('Gagal memperbarui jadwal:', err);
    }
  };

  const handleFileUploadClick = (docId) => {
    if (fileInputRefs.current[docId]) {
      fileInputRefs.current[docId].click();
    }
  };

  // Mengubah berkas / Re-upload jika terjadi salah pilih file
  const handleFileChange = async (docId, e) => {
    const file = e.target.files[0];
    if (!file) return;

    setDocuments((prevDocs) =>
      prevDocs.map((doc) =>
        doc.id === docId ? { ...doc, is_uploaded: 1, file_name: file.name } : doc
      )
    );

    const formData = new FormData();
    formData.append('document_id', docId);
    formData.append('file', file);
    formData.append('tindakan', selectedTindakan);
    
    try {
      await api.post('/client/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    } catch (err) {
      console.error('Gagal memperbarui file di server:', err);
    }
  };

  if (loading) return <div className="page text-center">Menghubungkan ke layanan database MyBiro...</div>;

  if (role === 'lawyer') {
    return (
      <div className="page">
        <div className="page-title animate-in">
          <h1>Kelola Dashboard Profil & Jasa</h1>
          <p>Lengkapi keahlian spesialisasi, biografi, tarif konsultasi, dan waktu operasional aktif Anda.</p>
        </div>
        <LawyerProfilJadwal
          profileData={profileData}
          scheduleData={scheduleData}
          onSaveProfile={handleSaveProfile}
          onSaveSchedule={handleSaveSchedule}
        />
      </div>
    );
  }

  // SISI CUSTOMER / CLIENT
  const safeDocuments = Array.isArray(documents) ? documents : mockDocuments;
  const completed = safeDocuments.filter((item) => item && item.is_uploaded === 1).length;
  const progress = safeDocuments.length > 0 ? Math.round((completed / safeDocuments.length) * 100) : 0;

  return (
    <div className="page checklist-page">
      <section className="claim-tabs animate-in">
        {claimTypes.map((item) => (
          <button 
            key={item} 
            className={`claim-tab ${activeTab === item ? 'is-active' : ''}`} 
            onClick={() => setActiveTab(item)}
          >
            {item}
          </button>
        ))}
      </section>

      {/* DROPDOWN TINDAKAN INTERAKTIF */}
      <div className="dropdown-container animate-in" style={{ position: 'relative', marginBottom: '15px' }}>
        <button 
          className="claim-select" 
          onClick={() => setShowTindakanDropdown(!showTindakanDropdown)}
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '12px', background: '#fff', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer' }}
        >
          <span>Tindakan: {selectedTindakan}</span>
          <ChevronDown size={16} style={{ transform: showTindakanDropdown ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
        </button>

        {showTindakanDropdown && (
          <div className="dropdown-menu" style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', border: '1px solid #ddd', borderRadius: '6px', marginTop: '5px', zIndex: 10, boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            {tindakanOptions.map((option) => (
              <div 
                key={option} 
                onClick={() => {
                  setSelectedTindakan(option);
                  setShowTindakanDropdown(false);
                }}
                style={{ padding: '10px 12px', cursor: 'pointer', background: selectedTindakan === option ? '#f0f4f8' : 'transparent', fontWeight: selectedTindakan === option ? '600' : 'normal' }}
                onMouseEnter={(e) => e.target.style.background = '#f7fafc'}
                onMouseLeave={(e) => e.target.style.background = selectedTindakan === option ? '#f0f4f8' : 'transparent'}
              >
                {option}
              </div>
            ))}
          </div>
        )}
      </div>

      <section className="panel checklist-summary animate-in-2">
        <div className="checklist-summary__ring" style={{ '--progress': `${progress}%` }}>
          <span>{progress}%</span>
        </div>
        <div className="checklist-summary__copy">
          <h2>Berkas Siap</h2>
          <p>Lengkapi berkas medis klaim asuransi Anda secara berkala.</p>
        </div>
      </section>

      <section className="document-section animate-in-3" style={{ marginTop: '20px' }}>
        <div className="document-section__header" style={{ marginBottom: '15px' }}>
          <h3>Daftar Dokumen Pendukung</h3>
        </div>
        
        <div className="document-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {safeDocuments.map((doc) => (
            <article key={doc.id} className="document-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', border: '1px solid #eee', borderRadius: '8px', background: '#fff' }}>
              <div className="document-card__copy">
                <strong style={{ display: 'block' }}>{doc.document_name}</strong>
                {doc.file_name && <small style={{ color: '#2b6cb0', display: 'block', marginTop: '2px', fontWeight: '500' }}>📄 {doc.file_name}</small>}
                <span className={`badge ${doc.status === 'WAJIB' ? 'danger' : ''}`} style={{ fontSize: '11px', color: '#e53e3e', fontWeight: 'bold' }}>{doc.status}</span>
              </div>
              
              <div className="document-card__actions" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input 
                  type="file" 
                  ref={el => fileInputRefs.current[doc.id] = el} 
                  style={{ display: 'none' }} 
                  onChange={(e) => handleFileChange(doc.id, e)}
                />

                {doc.is_uploaded === 1 ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'green', fontSize: '13px', fontWeight: 'bold' }}>
                      <Check size={16} /> Ready
                    </span>
                    {/* Tombol ganti/edit berkas jika salah unggah */}
                    <button 
                      className="ghost-button small" 
                      onClick={() => handleFileUploadClick(doc.id)}
                      title="Ganti berkas baru"
                      style={{ padding: '4px 8px', display: 'flex', alignItems: 'center', gap: '4px', background: '#edf2f7', borderColor: '#cbd5e0' }}
                    >
                      <RefreshCw size={12} /> Ganti File
                    </button>
                  </div>
                ) : (
                  <button 
                    className="ghost-button small" 
                    onClick={() => handleFileUploadClick(doc.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Upload size={14} /> Unggah Berkas
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}