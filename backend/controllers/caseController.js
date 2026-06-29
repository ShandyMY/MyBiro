import db from "../db.js"; 

// 1. Mengambil data kasus spesifik milik user yang sedang login (Client / Lawyer)
export const getCasesByUser = async (req, res) => {
    try {
        // Ambil data identitas dari token JWT middleware auth
        const identifier = req.user?.fullname || req.user?.username || req.user?.email || "user1";
        const userRole = req.user?.role; 
        const userId = req.user?.id; // Pastikan middleware auth kamu menyimpan req.user.id

        let query = "";
        let queryParams = [];

        // JIKA YANG LOGIN ADALAH LAWYER: 
        // Kita cari berdasarkan lawyer_name (nama lengkap), email, ATAU kolom lawyer_id yang baru
        if (userRole === 'lawyer' || identifier.toLowerCase().includes('lawyer')) {
            query = `
                SELECT id, client_name, lawyer_name, lawyer_id, case_type, status, created_at 
                FROM cases 
                WHERE lawyer_name = ? 
                   OR lawyer_name LIKE ? 
                   OR lawyer_id = ?
                   OR lawyer_name = 'Advokat Umum'
                ORDER BY created_at DESC
            `;
            // Kita pecah identifier (misal "lawyer3@mybiro.com" diambil "lawyer3" nya saja jika nama asli belum di-set)
            const shortName = identifier.split('@')[0]; 
            queryParams = [identifier, `%${shortName}%`, userId];
        } 
        // JIKA YANG LOGIN ADALAH CLIENT / USER:
        else {
            query = `
                SELECT id, client_name, lawyer_name, lawyer_id, case_type, status, created_at 
                FROM cases 
                WHERE client_name = ? OR client_name = 'user1'
                ORDER BY created_at DESC
            `;
            queryParams = [identifier];
        }
        
        const [results] = await db.query(query, queryParams);
        return res.json(results);

    } catch (error) {
        console.error("Gagal mengambil data kasus:", error);
        return res.status(500).json({ error: "Gagal mengambil data dari database" });
    }
};

// 2. Menyimpan order asli ke tabel 'cases' menggunakan data User aktif secara dinamis
export const createOrder = async (req, res) => {
    try {
        const { case_type, lawyer_name, lawyer_id } = req.body;
        
        const clientName = req.user?.fullname || req.user?.username || req.user?.email || "user1"; 
        const selectedLawyer = lawyer_name || "Advokat Umum";
        const selectedLawyerId = lawyer_id || null;

        const uniqueId = "CASE-" + Date.now();

        // Menyimpan id pengacara ke kolom baru agar halaman chat bisa membaca tujuannya dengan solid
        const query = `
            INSERT INTO cases (id, client_name, lawyer_name, lawyer_id, case_type, status, created_at) 
            VALUES (?, ?, ?, ?, ?, 'AKTIF', NOW())
        `;

        await db.query(query, [
            uniqueId,
            clientName,
            selectedLawyer,
            selectedLawyerId,
            case_type || 'Konsultasi Hukum'
        ]);
        
        return res.status(201).json({
            message: "Order berhasil dibuat secara dinamis!",
            caseId: uniqueId,
            client_name: clientName,
            lawyer_name: selectedLawyer,
            lawyer_id: selectedLawyerId
        });

    } catch (error) {
        console.error("Error pada server controller saat createOrder:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
};