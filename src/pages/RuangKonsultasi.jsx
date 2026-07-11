import React, { useState, useEffect } from 'react';
import api from '../services/api'; 
import {
  Bot,
  Phone,
  Search,
  Send,
  Video,
  MoreVertical,
  User
} from 'lucide-react';

// -------------------------------------------------------------
// SISI LAWYER WORKSPACE (Sudah disinkronkan ke endpoint /cases)
// -------------------------------------------------------------
function LawyerRuangKonsultasi() {
  const [contacts, setContacts] = useState([]);
  const [activeContactId, setActiveContactId] = useState(null);
  const [activeCase, setActiveCase] = useState(null);
  const [messages, setMessages] = useState([]);
  const [currentLawyer, setCurrentLawyer] = useState({ fullname: 'Memuat...', specialization: 'Lawyer' });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);

  const getInitials = (name) => {
    if (!name) return '??';
    return name.split(' ').filter(n => !n.includes('.')).map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  useEffect(() => {
    const initDashboard = async () => {
      setLoading(true);

      // PERBAIKAN KRITIS: sebelumnya profil & daftar kasus diambil dalam
      // satu try/catch yang sama. Kalau endpoint /lawyers/profile gagal
      // (misalnya error di server), maka api.get('/cases') TIDAK PERNAH
      // dipanggil karena await di atasnya sudah melempar error lebih dulu.
      // Akibatnya daftar klien selalu kosong dan lawyer tidak pernah bisa
      // membuka/membalas percakapan sama sekali. Sekarang dipisah supaya
      // masing-masing gagal secara independen.
      try {
        const authRes = await api.get('/lawyers/profile');
        if (authRes.data) setCurrentLawyer(authRes.data);
      } catch (error) {
        console.error('Gagal memuat profil lawyer:', error);
      }

      try {
        // Menembak endpoint kasus yang sama dengan customer agar sinkron
        const response = await api.get('/cases');
        const data = Array.isArray(response.data) ? response.data : (response.data.cases || response.data.data || []);
        setContacts(data);

        if (data.length > 0) setActiveContactId((prev) => prev ?? data[0].id);
      } catch (error) {
        console.error('Gagal menginisialisasi daftar kasus lawyer:', error);
      } finally {
        setLoading(false);
      }
    };
    initDashboard();
  }, []);

  useEffect(() => {
    if (!activeContactId) return;

    const fetchCaseDetails = async () => {
      try {
        // Mengambil pesan percakapan berdasarkan ID Kasus dari database
        const msgRes = await api.get(`/consultations/${activeContactId}/messages`);
        setMessages(msgRes.data || []);
      } catch (error) {
        console.error('Gagal memuat detail pesan untuk lawyer:', error);
      }
    };

    fetchCaseDetails();

    // PERBAIKAN: polling ringan agar balasan/pesan baru dari klien
    // (atau dari sisi lawyer lain) otomatis muncul tanpa reload manual.
    const interval = setInterval(fetchCaseDetails, 4000);
    return () => clearInterval(interval);
  }, [activeContactId]);

  useEffect(() => {
    const currentActive = contacts.find(c => c.id === activeContactId);
    if (currentActive) setActiveCase(currentActive);
  }, [activeContactId, contacts]);

  const sendMsg = async () => {
    if (!input.trim() || !activeContactId) return;

    const textToSend = input;
    setInput('');

    try {
      // PERBAIKAN: gunakan pesan hasil simpanan dari server (lengkap dengan
      // id & created_at) alih-alih objek lokal mentah, supaya konsisten
      // dengan data yang dikembalikan endpoint GET messages.
      const res = await api.post(`/consultations/${activeContactId}/messages`, {
        sender_role: 'lawyer',
        message_text: textToSend,
      });
      setMessages((prev) => [...prev, res.data]);
    } catch (error) {
      console.error('Gagal mengirim pesan dari lawyer:', error);
      setInput(textToSend);
    }
  };

  if (loading) return <div className="page text-center" style={{ padding: '40px' }}>Memuat Ruang Konsultasi...</div>;

  return (
    <div className="consultation-layout" style={{ display: 'flex', height: 'calc(100vh - 100px)', overflow: 'hidden' }}>
      {/* SIDEBAR DAFTAR KLIEN */}
      <aside className="chat-sidebar" style={{ width: '300px', borderRight: '1px solid #eee', padding: '15px' }}>
        <div className="chat-sidebar__head">
          <div className="chat-profile-card" style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '15px' }}>
            <div className="chat-profile-card__avatar" style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
              {getInitials(currentLawyer.fullname)}
            </div>
            <div>
              <strong style={{ display: 'block' }}>{currentLawyer.fullname}</strong>
              <span style={{ fontSize: '12px', color: '#666' }}>{currentLawyer.specialization || 'Advokat Mitra'}</span>
            </div>
          </div>
          <div className="chat-search" style={{ display: 'flex', alignItems: 'center', gap: '5px', background: '#f5f5f5', padding: '5px 10px', borderRadius: '6px' }}>
            <Search size={13} color="#999" />
            <input placeholder="Cari klien..." style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%' }} />
          </div>
        </div>

        <div className="chat-contact-list" style={{ marginTop: '20px' }}>
          {contacts.map((c) => (
            <div
              key={c.id}
              onClick={() => setActiveContactId(c.id)}
              style={{ padding: '10px', borderRadius: '6px', background: activeContactId === c.id ? '#edf2f7' : 'transparent', cursor: 'pointer', marginBottom: '5px', display: 'flex', gap: '10px' }}
            >
              <div className="chat-contact__avatar" style={{ width: '35px', height: '35px', borderRadius: '50%', color: '#0056b3', background: `#0056b320`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                {getInitials(c.client_name)}
              </div>
              <div className="chat-contact__content" style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '14px' }}>
                  <span>{c.client_name || 'Klien Baru'}</span>
                  <small style={{ color: 'green' }}>Aktif</small>
                </div>
                <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>{c.case_type || 'Konsultasi Hukum'}</p>
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* RUANG CHAT UTAMA */}
      <section className="chat-room" style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff' }}>
        {activeCase ? (
          <>
            <div className="chat-room__header" style={{ padding: '15px 20px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="chat-room__identity" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div className="chat-room__avatar" style={{ width: '35px', height: '35px', borderRadius: '50%', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                  {getInitials(activeCase.client_name)}
                </div>
                <div>
                  <strong style={{ display: 'block' }}>{activeCase.client_name}</strong>
                  <span style={{ fontSize: '12px', color: '#666' }}>Status: {activeCase.status || 'AKTIF'}</span>
                </div>
              </div>
              <div className="chat-room__actions" style={{ display: 'flex', gap: '10px' }}>
                {[Phone, Video, MoreVertical].map((Icon, i) => (
                  <button key={i} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}><Icon size={15} /></button>
                ))}
              </div>
            </div>

            <div className="chat-room__messages" style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {messages.map((m, i) => {
                const isMe = m.sender_role === 'lawyer';
                return (
                  <div key={i} style={{ alignSelf: isMe ? 'flex-end' : 'flex-start', maxWidth: '70%' }}>
                    <div style={{ background: isMe ? 'var(--primary-color, #0056b3)' : '#edf2f7', color: isMe ? '#fff' : '#333', padding: '10px 14px', borderRadius: '8px' }}>
                      {m.message_text}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="chat-room__composer" style={{ padding: '15px', borderTop: '1px solid #eee', display: 'flex', gap: '10px' }}>
              <input 
                value={input} 
                onChange={(e) => setInput(e.target.value)} 
                onKeyDown={(e) => e.key === 'Enter' && sendMsg()}
                placeholder="Tulis tanggapan advokat..." 
                style={{ flex: 1, padding: '10px', border: '1px solid #ddd', borderRadius: '6px', outline: 'none' }}
              />
              <button onClick={sendMsg} style={{ background: 'var(--primary-color, #0056b3)', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                Kirim <Send size={14} />
              </button>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>Silakan pilih klien untuk memulai.</div>
        )}
      </section>
    </div>
  );
}

// -------------------------------------------------------------
// SISI CUSTOMER / CLIENT WORKSPACE 
// -------------------------------------------------------------
function CustomerRuangKonsultasi({ user }) {
  const [chatMode, setChatMode] = useState('ai'); 
  const [lawyerContacts, setLawyerContacts] = useState([]);
  const [activeLawyerId, setActiveLawyerId] = useState(null);
  const [lawyerMessages, setLawyerMessages] = useState([]);
  const [customerInput, setCustomerInput] = useState('');

  const [aiMessages, setAiMessages] = useState([
    { from: 'ai', text: 'Halo! Saya LexiHealth AI. Ada masalah hukum atau regulasi yang ingin Anda konsultasikan?' }
  ]);

  useEffect(() => {
    if (chatMode === 'lawyer') {
      const loadCustomerConsultations = async () => {
        try {
          const res = await api.get('/cases'); 
          const rawData = Array.isArray(res.data) ? res.data : (res.data.cases || res.data.data || []);
          setLawyerContacts(rawData);
          if (rawData.length > 0) {
            setActiveLawyerId(rawData[0].id);
          }
        } catch (err) {
          console.error("Gagal memuat chat pengacara:", err);
        }
      };
      loadCustomerConsultations();
    }
  }, [chatMode]);

  useEffect(() => {
    if (!activeLawyerId || chatMode !== 'lawyer') return;
    const loadMessages = async () => {
      try {
        const res = await api.get(`/consultations/${activeLawyerId}/messages`);
        setLawyerMessages(res.data || []);
      } catch (err) {
        console.error("Gagal memuat riwayat pesan:", err);
      }
    };
    loadMessages();

    // PERBAIKAN: polling ringan agar balasan advokat otomatis muncul
    // tanpa perlu pindah tab / reload halaman secara manual.
    const interval = setInterval(loadMessages, 4000);
    return () => clearInterval(interval);
  }, [activeLawyerId, chatMode]);

  const handleSendMessage = async () => {
    if (!customerInput.trim()) return;

    if (chatMode === 'ai') {
      const userMsg = { from: 'customer', text: customerInput };
      setAiMessages(prev => [...prev, userMsg]);
      setCustomerInput('');

      setTimeout(() => {
        setAiMessages(prev => [...prev, {
          from: 'ai',
          text: `Berdasarkan analisis awal terkait "${userMsg.text}", mohon siapkan berkas pendukung Anda agar dapat ditinjau lebih lanjut.`
        }]);
      }, 1000);

    } else {
      if (!activeLawyerId) return;
      const textToSend = customerInput;
      setCustomerInput('');

      try {
        // PERBAIKAN: pakai data hasil simpanan dari server (bukan payload
        // mentah) supaya konsisten dengan data dari endpoint GET messages.
        const res = await api.post(`/consultations/${activeLawyerId}/messages`, {
          sender_role: 'client',
          message_text: textToSend,
        });
        setLawyerMessages(prev => [...prev, res.data]);
      } catch (err) {
        console.error("Gagal mengirim pesan ke advokat:", err);
        setCustomerInput(textToSend);
      }
    }
  };

  return (
    <div className="page" style={{ padding: '20px', height: 'calc(100vh - 100px)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
        <button onClick={() => setChatMode('ai')} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', border: '1px solid #ddd', background: chatMode === 'ai' ? '#edf2f7' : '#fff', borderRadius: '6px', cursor: 'pointer' }}>
          <Bot size={16} /> Tanya LexiHealth AI
        </button>
        <button onClick={() => setChatMode('lawyer')} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', border: '1px solid #ddd', background: chatMode === 'lawyer' ? '#edf2f7' : '#fff', borderRadius: '6px', cursor: 'pointer' }}>
          <User size={16} /> Obrolan Advokat Anda
        </button>
      </div>

      <div style={{ display: 'flex', flex: 1, gap: '15px', overflow: 'hidden' }}>
        {chatMode === 'lawyer' && (
          <aside style={{ width: '250px', borderRight: '1px solid #eee', paddingRight: '10px', overflowY: 'auto' }}>
            <h4 style={{ fontSize: '13px', color: '#666', marginBottom: '10px' }}>Daftar Konsultan Aktif</h4>
            {lawyerContacts.map(c => (
              <div key={c.id} onClick={() => setActiveLawyerId(c.id)} style={{ padding: '10px', borderRadius: '6px', background: activeLawyerId === c.id ? '#edf2f7' : 'transparent', cursor: 'pointer', marginBottom: '5px' }}>
                <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{c.lawyer_name || 'Advokat Mitra'}</div>
                <small style={{ color: 'blue' }}>{c.case_type || 'Kasus Hukum'}</small>
              </div>
            ))}
          </aside>
        )}

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff', borderRadius: '8px', border: '1px solid #eee', overflow: 'hidden' }}>
          <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {chatMode === 'ai' ? (
              aiMessages.map((m, idx) => (
                <div key={idx} style={{ alignSelf: m.from === 'ai' ? 'flex-start' : 'flex-end', maxWidth: '70%' }}>
                  <div style={{ background: m.from === 'ai' ? '#f1f5f9' : 'blue', color: m.from === 'ai' ? '#333' : '#fff', padding: '12px', borderRadius: '8px' }}>
                    {m.text}
                  </div>
                </div>
              ))
            ) : (
              lawyerMessages.map((m, idx) => {
                const isClient = m.sender_role === 'client';
                return (
                  <div key={idx} style={{ alignSelf: isClient ? 'flex-end' : 'flex-start', maxWidth: '70%' }}>
                    <div style={{ background: isClient ? 'blue' : '#edf2f7', color: isClient ? '#fff' : '#333', padding: '12px', borderRadius: '8px' }}>
                      {m.message_text}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div style={{ padding: '15px', borderTop: '1px solid #eee', display: 'flex', gap: '10px', background: '#fcfcfc' }}>
            <input 
              value={customerInput}
              onChange={(e) => setCustomerInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={chatMode === 'ai' ? "Tanyakan sesuatu pada AI..." : "Ketik pesan ke advokat pendamping..."}
              style={{ flex: 1, padding: '10px 12px', border: '1px solid #ddd', borderRadius: '6px', outline: 'none' }}
            />
            <button onClick={handleSendMessage} style={{ background: 'blue', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '6px', cursor: 'pointer' }}>
              Kirim
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RuangKonsultasi({ role, user }) {
  if (role === 'lawyer') {
    return <LawyerRuangKonsultasi />;
  }
  return <CustomerRuangKonsultasi user={user} />;
}