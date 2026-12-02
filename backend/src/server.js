require("dotenv").config();

const express = require("express");
const pool = require("./config/db");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Hospital Management API is running");
});

app.get("/test-db", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT current_database() AS database"
        );

        res.json({
            message: "Database connected successfully",
            database: result.rows[0].database
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Database error" });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});