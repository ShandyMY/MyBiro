import pool from "../db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
    try {
        // 1. Ambil properti 'role' yang dikirim dari form frontend
        const { fullname, email, password, role } = req.body;

        // PERBAIKAN: Batasi role yang boleh didaftarkan hanya customer/lawyer
        const allowedRoles = ["customer", "lawyer"];
        const finalRole = allowedRoles.includes(role) ? role : "customer";

        const [existing] = await pool.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Email sudah digunakan"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await pool.query(
            `INSERT INTO users
            (fullname, email, password, role)
            VALUES (?, ?, ?, ?)`,
            [fullname, email, hashedPassword, finalRole]
        );

        res.json({
            success: true,
            message: `Registrasi sebagai ${finalRole} berhasil`
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password, role } = req.body;

        // PERBAIKAN KRITIS #1: Wajibkan role dikirim dan valid
        const allowedRoles = ["customer", "lawyer"];
        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Portal login tidak valid"
            });
        }

        const [rows] = await pool.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Email tidak ditemukan"
            });
        }

        const user = rows[0];

        const validPassword = await bcrypt.compare(
            password,
            user.password
        );

        if (!validPassword) {
            return res.status(400).json({
                success: false,
                message: "Password salah"
            });
        }

        // PERBAIKAN KRITIS #2: Tolak login jika role akun di DB
        // tidak sama dengan portal (role) yang dipilih di frontend.
        // Inilah inti bug: sebelumnya baris ini tidak ada sama sekali,
        // sehingga akun lawyer bisa login lewat form customer dan sebaliknya.
        if (user.role !== role) {
            return res.status(403).json({
                success: false,
                message:
                    role === "lawyer"
                        ? "Akun ini bukan akun Lawyer. Silakan login melalui Portal Klien (Customer)."
                        : "Akun ini bukan akun Customer. Silakan login melalui Portal Advokat (Lawyer)."
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                fullname: user.fullname,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};