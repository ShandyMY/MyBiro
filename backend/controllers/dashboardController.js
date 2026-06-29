import pool from "../db.js";

// GET STATS
export const getStats = async (req, res) => {
    try {
        // contoh query (sesuaikan nama tabel kamu)
        const [active] = await pool.query(
            "SELECT COUNT(*) AS total FROM consultations WHERE status = 'active'"
        );

        const [pending] = await pool.query(
            "SELECT COUNT(*) AS total FROM cases WHERE status = 'pending'"
        );

        const [completed] = await pool.query(
            "SELECT COUNT(*) AS total FROM cases WHERE status = 'completed'"
        );

        const [income] = await pool.query(
            "SELECT SUM(amount) AS total FROM transactions"
        );

        res.json({
            stats: [
                {
                    label: "Konsultasi Aktif",
                    value: active[0].total || 0,
                },
                {
                    label: "Kasus Menunggu",
                    value: pending[0].total || 0,
                },
                {
                    label: "Kasus Selesai",
                    value: completed[0].total || 0,
                },
                {
                    label: "Total Pendapatan",
                    value: `Rp ${income[0].total || 0}`,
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