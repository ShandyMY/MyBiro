import pool from "../db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
    try {
        // 1. Ambil properti 'role' yang dikirim dari form frontend
        const { fullname, email, password, role } = req.body; 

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

        // 2. Tentukan fallback nilai default jika seandainya 'role' kosong
        const finalRole = role || "customer";

        // 3. Masukkan variabel finalRole ke dalam parameter query MySQL
        await pool.query(
            `INSERT INTO users
            (fullname, email, password, role)
            VALUES (?, ?, ?, ?)`,
            [fullname, email, hashedPassword, finalRole] // <--- Diperbarui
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

        const { email, password } = req.body;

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