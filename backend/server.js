import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.js";
import lawyerRoutes from "./routes/lawyerRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import caseRoutes from "./routes/caseRoutes.js";
import clientRoutes from "./routes/clientRoutes.js";
import consultationRoutes from "./routes/consultationRoutes.js";

dotenv.config();

const app = express();

// Perbaikan Middleware CORS agar mendungkung semua method & port lokal secara luas
app.use(cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// Pemetaan Rute Global API
app.use("/api/auth", authRoutes);
app.use("/api/lawyers", lawyerRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/cases", caseRoutes);
app.use("/api/client", clientRoutes);
app.use("/api/consultations", consultationRoutes);

// test route
app.get("/", (req, res) => {
    res.send("MyBiro API Running");
});

app.get("/test", (req, res) => {
    res.json({ ok: true });
});

// server start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});