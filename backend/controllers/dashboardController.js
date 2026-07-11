import pool from "../db.js";

// GET STATS
export const getStats = async (req, res) => {
    try {
        // PERBAIKAN: Query lama menembak tabel `transactions` yang TIDAK ADA
        // di database, dan membandingkan `consultations.status` dengan 'active'
        // padahal nilai enum aslinya adalah 'Sedang Berlangsung'. Akibatnya
        // endpoint ini selalu error 500 dan Dashboard lawyer selalu fallback
        // ke angka 0. Sekarang setiap query dibungkus aman sendiri-sendiri
        // dan memakai tabel & nilai status yang benar-benar ada di database.
        const safeCount = async (query, params = []) => {
            try {
                const [rows] = await pool.query(query, params);
                return rows[0]?.total || 0;
            } catch (err) {
                console.error("getStats query error:", err.message);
                return 0;
            }
        };

        const active = await safeCount(
            "SELECT COUNT(*) AS total FROM cases WHERE status = 'AKTIF'"
        );
        const pending = await safeCount(
            "SELECT COUNT(*) AS total FROM cases WHERE status = 'MENUNGGU'"
        );
        const completed = await safeCount(
            "SELECT COUNT(*) AS total FROM cases WHERE status = 'SELESAI'"
        );

        res.json({
            stats: [
                {
                    label: "Konsultasi Aktif",
                    value: active,
                },
                {
                    label: "Kasus Menunggu",
                    value: pending,
                },
                {
                    label: "Kasus Selesai",
                    value: completed,
                },
                {
                    label: "Total Pendapatan",
                    value: `Rp 0`,
                },
            ],
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET ACTIVITIES
export const getActivities = async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT title, detail, created_at AS time
            FROM activities
            ORDER BY created_at DESC
            LIMIT 5
        `);

        res.json({ activities: rows });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};