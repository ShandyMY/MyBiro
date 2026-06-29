import React, { useState, useEffect } from 'react';
import api from '../services/api'; 
import {
  ArrowLeft,
  Download,
  FileCheck2,
  FileText,
  LockKeyhole,
  Paperclip,
  Scale,
  ShieldCheck,
  UserRound,
} from 'lucide-react';

export default function ReportDetail({ role = 'customer', caseId, onNavigate }) {
  const backTarget = role === 'lawyer' ? 'kasus' : 'history';
  
  const [report, setReport] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchReportDetail = async () => {
      // Validasi ketat jika caseId tidak terbawa dari list utama
      if (!caseId || caseId === "null" || caseId === "undefined") {
        setError("ID Kasus tidak terbaca dengan benar. Silakan kembali ke halaman riwayat dan pilih ulang.");
        setLoading(false);
        return;
      }

      try {
        setError(null);
        setLoading(true);
        
        const response = await api.get(`/cases/report/${encodeURIComponent(caseId)}`);
        const data = response.data;
        
        setReport(data.report);
        setTimeline(data.timeline || []);
        setAttachments(data.attachments || []);
      } catch (error) {
        console.error('Gagal mengambil detail laporan dari MySQL:', error);
        const errorMsg = error.response?.data?.message || error.message;
        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    };

    fetchReportDetail();
  }, [caseId]);

  if (loading) {
    return <div className="page text-center" style={{ padding: '50px' }}>Memuat dokumen rahasia...</div>;
  }

  if (error) {
    return (
      <div className="page text-center" style={{ padding: '50px' }}>
        <p style={{ color: 'var(--danger)', marginBottom: '20px' }}>{error}</p>
        <button className="primary-button small" onClick={() => onNavigate(backTarget)}>Kembali ke Riwayat</button>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="page text-center" style={{ padding: '50px' }}>
        <p>Laporan tidak ditemukan atau Anda tidak memiliki hak akses berkas.</p>
        <button className="ghost-button" onClick={() => onNavigate(backTarget)}>Kembali</button>
      </div>
    );
  }

  return (
    <div className="report-page animate-in">
      <div className="checkout-topline report-topline">
        <button className="checkout-back" onClick={() => onNavigate(backTarget)}>
          <ArrowLeft size={18} />
          Kembali
        </button>
        <div className="secure-label">
          <LockKeyhole size={16} />
          Secure Document
        </div>
      </div>

      <section className="report-stage">
        <div className="report-heading">
          <div>
            <span className="eyebrow">Pratinjau Dokumen Resmi</span>
            <h1>Detail Laporan</h1>
          </div>
          <button className="ghost-button">
            <Download size={15} />
            Unduh PDF
          </button>
        </div>

        <article className="report-paper">
          <header className="report-paper__header">
            <div>
              <strong>MyBiro</strong>
              <span>Legal Technology Solutions</span>
            </div>
            <div>
              <span>Case ID: #{report.case_id}</span>
              <span>Tanggal Cetak: {report.print_date}</span>
            </div>
          </header>

          <h2>Laporan Ringkasan Konsultasi Hukum Medis</h2>

          <section className="report-two-col">
            <div className="report-block">
              <div className="report-block__title">
                <UserRound size={15} />
                Detail Pasien / Klien
              </div>
              <dl>
                <dt>Nama Lengkap</dt>
                <dd>{report.patient_name}</dd>
                <dt>NIK</dt>
                <dd>{report.patient_nik}</dd>
                <dt>No. BPJS</dt>
                <dd>{report.patient_bpjs}</dd>
              </dl>
            </div>

            <div className="report-block">
              <div className="report-block__title">
                <Scale size={15} />
                Detail Pendamping
              </div>
              <dl>
                <dt>Nama Advokat</dt>
                <dd>{report.lawyer_name}</dd>
                <dt>Firma Hukum</dt>
                <dd>{report.lawyer_firm}</dd>
                <dt>Spesialisasi</dt>
                <dd>{report.lawyer_specialty}</dd>
              </dl>
            </div>
          </section>

          <section className="report-block report-block--wide">
            <div className="report-block__title">
              <FileText size={15} />
              Ringkasan Hukum
            </div>
            <p className="report-callout" style={{ whiteSpace: 'pre-line' }}>
              {report.legal_summary}
            </p>
          </section>

          <section className="report-block report-block--wide">
            <div className="report-block__title">
              <FileCheck2 size={15} />
              Kronologi Aktivitas
            </div>
            <div className="report-table">
              <div className="report-table__head">
                <span>Tanggal</span>
                <span>Aktivitas</span>
                <span>Status</span>
              </div>
              {timeline.map((item, index) => (
                <div key={item.id || index} className="report-table__row">
                  <strong>{item.activity_date}</strong>
                  <span>{item.activity_text}</span>
                  <em>{item.activity_status}</em>
                </div>
              ))}
            </div>
          </section>

          <section className="report-block report-block--wide">
            <div className="report-block__title">
              <Paperclip size={15} />
              Lampiran Terverifikasi
            </div>
            <div className="report-attachments">
              {attachments.map((item, index) => (
                <div key={item.id || index} className="report-attachment">
                  <FileText size={15} />
                  <span>{item.file_name}</span>
                </div>
              ))}
            </div>
          </section>

          <footer className="report-paper__footer">
            <p>
              Dokumen ini bersifat rahasia dan hanya diperuntukkan bagi pihak yang berkepentingan secara hukum.
              Penggunaan tanpa izin akan ditindak sesuai ketentuan yang berlaku.
            </p>
            <div className="report-qr">
              <ShieldCheck size={24} />
              <span>Verified by MyBiro</span>
            </div>
          </footer>
        </article>
      </section>
    </div>
  );
}