// Login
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


// Register
export const registerPatient = async (data) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const userQuery = `
            INSERT INTO users (
                username,
                password_hash,
                fname,
                lname,
                email,
                phone,
                bdate,
                gender,
                role
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'patient')
            RETURNING user_id
        `;

        const userResult = await client.query(userQuery, [
            data.username,
            data.password_hash,
            data.fname,
            data.lname,
            data.email ?? null,
            data.phone,
            data.bdate,
            data.gender
        ]);

        const userId = userResult.rows[0].user_id;

        const patientQuery = `
            INSERT INTO patient (
                patient_id,
                governorate,
                city,
                street,
                blood_type,
                emergency_phone
            )
            VALUES ($1, $2, $3, $4, $5, $6)
        `;

        await client.query(patientQuery, [
            userId,
            data.governorate,
            data.city,
            data.street,
            data.blood_type ?? null,
            data.emergency_phone ?? null
        ]);

        await client.query("COMMIT");

        return userId;

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};

// Logout
export const deleteRefreshToken = async (tokenHash) => {
    const query = `
        DELETE FROM refresh_tokens
        WHERE token_hash = $1
    `;

    await pool.query(query, [tokenHash]);
};

// Refresh
export const rotateRefreshToken = async (
    oldTokenHash,
    userId,
    newTokenHash,
    expiresAt
) => {

    const query = `
        UPDATE refresh_tokens AS rt
        SET
            token_hash = $3,
            created_at = NOW(),
            expires_at = $4
        FROM users AS u
        WHERE rt.token_hash = $1
            AND rt.user_id = $2
            AND rt.expires_at > NOW()
            AND rt.user_id = u.user_id
        RETURNING
            u.user_id,
            u.role
    `;

    const result = await pool.query(query, [
        oldTokenHash,
        userId,
        newTokenHash,
        expiresAt
    ]);

    return result.rows[0] || null;
};

// Users
export const findUserIdentityById = async (userId) => {
    const query = `
        SELECT user_id, role
        FROM users
        WHERE user_id = $1
    `;

    const result = await pool.query(query, [userId]);

    return result.rows[0] || null;
};