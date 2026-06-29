import express from "express";

const router = express.Router();

// TEST STATS (dummy dulu biar aman)
router.get("/stats", (req, res) => {
    try {
        res.json({
            stats: [
                {
                    label: "Konsultasi Aktif",
                    value: 0
                },
                {
                    label: "Kasus Menunggu",
                    value: 0
                },
                {
                    label: "Kasus Selesai",
                    value: 0
                },
                {
                    label: "Total Pendapatan",
                    value: "Rp 0"
                }
            ]
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// TEST ACTIVITIES
router.get("/activities", (req, res) => {
    try {
        res.json({
            activities: []
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;