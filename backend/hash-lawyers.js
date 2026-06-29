import db from "./db.js"; // Sesuaikan jalur ke file koneksi MySQL kamu
import bcrypt from "bcrypt";

const updateLawyerPasswords = async () => {
    try {
        // Buat hash asli dari password123 menggunakan library bcrypt aplikasi kamu
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash("password123", saltRounds);

        console.log("Hash Berhasil Dibuat:", hashedPassword);

        // Update semua password akun lawyer di database
        const query = "UPDATE users SET password = ? WHERE id BETWEEN 101 AND 106";
        
        db.query(query, [hashedPassword], (err, result) => {
            if (err) {
                console.error("Gagal mengupdate database:", err);
            } else {
                console.log(`Sukses! ${result.affectedRows} akun lawyer berhasil diperbarui.`);
            }
            process.exit();
        });
    } catch (error) {
        console.error("Error:", error);
        process.exit(1);
    }
};

updateLawyerPasswords();