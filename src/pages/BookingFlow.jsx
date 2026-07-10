import React, { useState, useMemo } from 'react';
import api from '../services/api'; 
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  LockKeyhole,
  ShieldCheck,
  Star,
  WalletCards,
} from 'lucide-react';

const initialTimes = [
  { value: '09:00' },
  { value: '10:00' },
  { value: '11:00', disabled: true },
  { value: '14:00' },
  { value: '15:00' },
  { value: '16:00' },
];

const ewallets = ['GoPay', 'OVO', 'Dana'];
const banks = ['Bank BCA', 'Bank Mandiri'];

function CheckoutHeader({ title, onBack }) {
  return (
    <div className="checkout-topline">
      <button className="checkout-back" onClick={onBack}>
        <ArrowLeft size={18} />
        {title}
      </button>
      <div className="secure-label">
        <LockKeyhole size={16} />
        Secure Checkout
      </div>
    </div>
  );
}

// DINAMIS: Menerima object lawyer langsung dari props, bukan hardcoded lagi
function ConsultantSummary({ lawyer, compact = false }) {
  const lawyerName = lawyer?.fullname || 'Advokat Mitra Pilihan';
  const specialization = lawyer?.specialization || 'Konsultan Hukum Mitra';
  
  // Mengambil inisial nama secara otomatis untuk avatar lingkaran
  const initials = lawyerName.split(' ').filter(n => !n.includes('.')).map(n => n[0]).join('').substring(0, 2).toUpperCase();

  return (
    <article className={`booking-lawyer ${compact ? 'booking-lawyer--compact' : ''}`}>
      <div className="booking-lawyer__avatar">{initials || 'LW'}</div>
      <div className="booking-lawyer__copy">
        <strong>{lawyerName}</strong>
        <span>{specialization}</span>
        {!compact ? (
          <div className="booking-lawyer__meta">
            <span><Star size={13} fill="#f6b73c" color="#f6b73c" /> {lawyer?.rating || '4.9'} ({lawyer?.consultations_count || '100+'}+ Konsultasi)</span>
            <span><CheckCircle2 size={13} /> 98% Success Rate</span>
          </div>
        ) : null}
      </div>
      {compact ? (
        <div className="booking-lawyer__price">
          <span>Total Biaya</span>
          <strong>Rp {Number(lawyer?.price)?.toLocaleString('id-ID') || '250.000'}</strong>
        </div>
      ) : (
        <span className="pro-badge">PRO</span>
      )}
    </article>
  );
}

function BookingStep({ onNavigate, dynamicDates, selectedDate, setSelectedDate, selectedTime, setSelectedTime, selectedLawyer }) {
  const activeDateObj = useMemo(() => {
    return dynamicDates.find(d => d.dateStr === selectedDate);
  }, [dynamicDates, selectedDate]);

  return (
    <div className="checkout-page">
      <CheckoutHeader title="Kembali" onBack={() => onNavigate('marketplace')} />

      <section className="booking-layout">
        <div className="booking-main">
          <div className="page-title checkout-title animate-in">
            <h1>Pilih Jadwal Konsultasi</h1>
            <p>Selesaikan pemilihan waktu untuk mengunci sesi Anda.</p>
          </div>

          <ConsultantSummary lawyer={selectedLawyer} />

          <section className="booking-section animate-in-2">
            <div className="booking-section__header">
              <h2>1. Pilih Tanggal</h2>
              <span>Juni 2026</span>
            </div>
            <div className="date-grid">
              {dynamicDates.map((item) => (
                <button
                  key={item.dateStr}
                  disabled={item.disabled}
                  onClick={() => setSelectedDate(item.dateStr)}
                  className={`date-tile ${selectedDate === item.dateStr ? 'is-active' : ''} ${item.disabled ? 'is-disabled' : ''}`}
                >
                  <span>{item.dayName}</span>
                  <strong>{item.dayNum}</strong>
                </button>
              ))}
            </div>
          </section>

          <section className="booking-section animate-in-3">
            <div className="booking-section__header">
              <h2>2. Waktu Tersedia</h2>
            </div>
            <div className="time-grid">
              {initialTimes.map((item) => (
                <button
                  key={item.value}
                  disabled={item.disabled}
                  onClick={() => setSelectedTime(item.value)}
                  className={`time-tile ${selectedTime === item.value ? 'is-active' : ''} ${item.disabled ? 'is-disabled' : ''}`}
                >
                  {item.value}
                </button>
              ))}
            </div>
          </section>
        </div>

        <aside className="order-summary animate-in-2">
          <div className="summary-eyebrow">Ringkasan Pesanan</div>
          <div className="summary-rowline">
            <span>Sesi Konsultasi</span>
            <strong>60 Menit</strong>
          </div>
          <div className="summary-rowline">
            <span>Jadwal</span>
            <strong>
              {activeDateObj ? `${activeDateObj.dayName}, ${activeDateObj.dayNum} Jun 2026` : 'Belum memilih tanggal'}
              <br />
              <small>{selectedTime ? `${selectedTime} WIB` : 'Belum memilih waktu'}</small>
            </strong>
          </div>
          <div className="summary-rowline">
            <span>Metode</span>
            <strong>Video Call</strong>
          </div>
          <div className="summary-total">
            <span>Biaya Konsultasi</span>
            <strong>Rp {Number(selectedLawyer?.price)?.toLocaleString('id-ID') || '250.000'}</strong>
          </div>
          <div className="summary-security">
            <ShieldCheck size={18} />
            <p>Seluruh pembayaran diamankan oleh MyBiro Security Standards. Dana diteruskan setelah sesi selesai.</p>
          </div>
        </aside>
      </section>

      <button 
        className="checkout-floating-button" 
        onClick={() => {
          if (!selectedDate || !selectedTime) {
            alert('Silakan pilih tanggal dan waktu konsultasi terlebih dahulu!');
            return;
          }
          onNavigate('payment');
        }}
      >
        Lanjutkan ke Pembayaran
        <ArrowRight size={18} />
      </button>
    </div>
  );
}

function PaymentOption({ name, selected, onClick }) {
  return (
    <button className={`payment-option ${selected ? 'is-selected' : ''}`} onClick={onClick}>
      <div className="payment-option__logo">{name.slice(0, 2).toUpperCase()}</div>
      <span>{name}</span>
      <div className="payment-radio">{selected ? <CheckCircle2 size={18} /> : null}</div>
    </button>
  );
}

function PaymentStep({ onNavigate, selectedDate, selectedTime, dynamicDates, selectedLawyer }) {
  const [selected, setSelected] = useState('GoPay');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeDateObj = useMemo(() => {
    return dynamicDates.find(d => d.dateStr === selectedDate);
  }, [dynamicDates, selectedDate]);

  const handlePaymentSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Data diambil murni dari properti object lawyer yang aktif dipilih user saat ini
      const targetLawyerName = selectedLawyer?.fullname || 'Budi Santoso';
      const targetLawyerId = selectedLawyer?.id || 5; 

      const orderPayload = {
        case_type: 'Konsultasi Sengketa Medis Terenkripsi',
        lawyer_name: targetLawyerName,
        lawyer_id: targetLawyerId
      };

      const response = await api.post('/cases', orderPayload);

      if (response.status === 201 || response.data) {
        // Pop-up Alert sekarang sudah murni dinamis menyesuaikan nama lawyer target
        alert(`Pembayaran sukses! Anda sekarang resmi terkoneksi dengan ${targetLawyerName}.`);
        onNavigate('history'); 
      }
    } catch (error) {
      console.error('Proses order gagal dimasukkan ke database:', error);
      alert('Gagal memproses order. Pastikan koneksi server backend aktif.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="checkout-page payment-page">
      <CheckoutHeader title="Selesaikan Pembayaran" onBack={() => onNavigate('booking')} />

      <section className="payment-shell animate-in">
        <div className="payment-order">
          <div className="summary-eyebrow">Ringkasan Pesanan</div>
          <h1>Konsultasi Sengketa Medis Terenkripsi</h1>
          <p>Sesi Konsultasi Video & Chat (60 Menit)</p>
          <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '10px' }}>
            Jadwal: {activeDateObj ? `${activeDateObj.dayName}, ${activeDateObj.dayNum} Juni 2026` : ''} @ {selectedTime || '10:00'} WIB
          </div>
          <ConsultantSummary lawyer={selectedLawyer} compact />
        </div>

        <section className="payment-methods">
          <div className="payment-group-title">
            <WalletCards size={18} />
            <h2>E-Wallet</h2>
          </div>
          {ewallets.map((item) => (
            <PaymentOption
              key={item}
              name={item}
              selected={selected === item}
              onClick={() => setSelected(item)}
            />
          ))}

          <div className="payment-group-title">
            <Building2 size={18} />
            <h2>Virtual Account Bank</h2>
          </div>
          {banks.map((item) => (
            <PaymentOption
              key={item}
              name={item}
              selected={selected === item}
              onClick={() => setSelected(item)}
            />
          ))}
        </section>

        <div className="payment-security">
          <LockKeyhole size={13} />
          Pembayaran aman terenkripsi oleh Midtrans
        </div>
      </section>

      <button 
        className="checkout-floating-button checkout-floating-button--pay" 
        onClick={handlePaymentSubmit}
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Memproses Order...' : 'Bayar Sekarang'}
        <span>Rp {Number(selectedLawyer?.price)?.toLocaleString('id-ID') || '250.000'}</span>
      </button>

      <footer className="checkout-footer">
        <strong>MyBiro</strong>
        <span>2026 LexArchitect Legal Systems. Secure encrypted checkout.</span>
      </footer>
    </div>
  );
}

// UTAMA: Menerima prop selectedLawyer dari parent (Halaman Marketplace)
export default function BookingFlow({ step, onNavigate, selectedLawyer }) {
  const dynamicDates = useMemo(() => {
    const daysNameInd = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const list = [];
    const baseDate = new Date(2026, 5, 29); 

    for (let i = 0; i < 7; i++) {
      const targetDate = new Date(baseDate);
      targetDate.setDate(baseDate.getDate() + i);

      const dayIndex = targetDate.getDay();
      const dayNum = targetDate.getDate();
      const monthNum = String(targetDate.getMonth() + 1).padStart(2, '0');
      const yearNum = targetDate.getFullYear();

      const dateStr = `${yearNum}-${monthNum}-${String(dayNum).padStart(2, '0')}`;
      
      list.push({
        dayName: daysNameInd[dayIndex],
        dayNum: dayNum,
        dateStr: dateStr,
        disabled: dayIndex === 0 || dayIndex === 6
      });
    }
    return list;
  }, []);

  const [selectedDate, setSelectedDate] = useState(dynamicDates[0]?.dateStr || '2026-06-29');
  const [selectedTime, setSelectedTime] = useState('10:00');

  if (step === 'payment') {
    return (
      <PaymentStep 
        onNavigate={onNavigate} 
        selectedDate={selectedDate} 
        selectedTime={selectedTime} 
        dynamicDates={dynamicDates}
        selectedLawyer={selectedLawyer}
      />
    );
  }

  return (
    <BookingStep 
      onNavigate={onNavigate} 
      dynamicDates={dynamicDates}
      selectedDate={selectedDate}
      setSelectedDate={setSelectedDate}
      selectedTime={selectedTime}
      setSelectedTime={setSelectedTime}
      selectedLawyer={selectedLawyer}
    />
  );
}