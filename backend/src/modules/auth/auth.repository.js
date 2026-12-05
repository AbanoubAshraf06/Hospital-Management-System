import pool from "../../config/database.js";

export const findUserByUsername = async (username) => {

    const query = `
        SELECT user_id, username, password_hash, fname, lname, role
        FROM users
        WHERE username = $1
    `;

    const result = await pool.query(query, [username]);

    return result.rows[0] || null;
};


export const saveRefreshToken = async (userId, tokenHash, expiresAt) => {

    const query = `
        INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
        VALUES ($1, $2, $3)
    `;

    await pool.query(query, [userId, tokenHash, expiresAt]);
};