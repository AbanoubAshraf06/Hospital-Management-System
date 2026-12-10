// Admin
import pool from "../../config/database.js";

export const findAdminProfile = async (userId) => {

    const query = `
        SELECT
            user_id,
            username,
            fname,
            lname,
            email,
            phone,
            TO_CHAR(bdate, 'YYYY-MM-DD') AS bdate,
            gender,
            role,
            TO_CHAR(created_at, 'YYYY-MM-DD') AS created_at
        FROM users
        WHERE user_id = $1
            AND role = 'admin'
    `;

    const result = await pool.query(query, [userId]);

    return result.rows[0] || null;
};

// Update Admin
export const updateAdminProfile = async (userId, data) => {

    const allowedFields = [
        "username",
        "fname",
        "lname",
        "email",
        "phone",
        "bdate",
        "gender"
    ];

    const fields = allowedFields.filter(
        field => Object.hasOwn(data, field)
    );

    const values = fields.map(
        field => data[field]
    );

    const setClause = fields.map(
        (field, index) => `${field} = $${index + 1}`
    ).join(", ");

    const query = `
        UPDATE users
        SET ${setClause}
        WHERE user_id = $${values.length + 1}
            AND role = 'admin'
        RETURNING
            user_id,
            username,
            fname,
            lname,
            email,
            phone,
            TO_CHAR(bdate, 'YYYY-MM-DD') AS bdate,
            gender,
            role,
            TO_CHAR(created_at, 'YYYY-MM-DD') AS created_at
    `;

    const result = await pool.query(query, [
        ...values,
        userId
    ]);

    return result.rows[0] || null;
};

// Change Password
export const findPasswordHashById = async (userId) => {

    const query = `
        SELECT password_hash
        FROM users
        WHERE user_id = $1
    `;

    const result = await pool.query(query, [userId]);

    return result.rows[0]?.password_hash || null;
};

export const updatePassword = async (
    userId,
    oldPasswordHash,
    newPasswordHash,
    newTokenHash,
    expiresAt
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        const updateQuery = `
            UPDATE users
            SET password_hash = $1
            WHERE user_id = $2
                AND password_hash = $3
            RETURNING user_id
        `;

        const result = await client.query(updateQuery, [
            newPasswordHash,
            userId,
            oldPasswordHash
        ]);

        if (result.rowCount === 0) {
            await client.query("ROLLBACK");
            return false;
        }

        await client.query(
            "DELETE FROM refresh_tokens WHERE user_id = $1",
            [userId]
        );

        await client.query(`
            INSERT INTO refresh_tokens (
                user_id,
                token_hash,
                expires_at
            )
            VALUES ($1, $2, $3)
        `, [
            userId,
            newTokenHash,
            expiresAt
        ]);

        await client.query("COMMIT");

        return true;

    } catch (error) {

        await client.query("ROLLBACK");
        throw error;

    } finally {

        client.release();
    }
};

// Create Account
export const createAccount = async (data) => {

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
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING user_id, username, role
        `;

        const userResult = await client.query(userQuery, [
            data.username,
            data.password_hash,
            data.fname,
            data.lname,
            data.email ?? null,
            data.phone,
            data.bdate,
            data.gender,
            data.role
        ]);

        const user = userResult.rows[0];

        if (data.role === "doctor") {

            const doctorQuery = `
                INSERT INTO doctor (
                    doctor_id,
                    governorate,
                    city,
                    street,
                    qualification,
                    salary
                )
                VALUES ($1, $2, $3, $4, $5, $6)
            `;

            await client.query(doctorQuery, [
                user.user_id,
                data.governorate ?? null,
                data.city ?? null,
                data.street ?? null,
                data.qualification,
                data.salary
            ]);
        }

        if (data.role === "nurse") {

            const nurseQuery = `
                INSERT INTO nurse (
                    nurse_id,
                    governorate,
                    city,
                    street,
                    salary
                )
                VALUES ($1, $2, $3, $4, $5)
            `;

            await client.query(nurseQuery, [
                user.user_id,
                data.governorate ?? null,
                data.city ?? null,
                data.street ?? null,
                data.salary
            ]);
        }

        await client.query("COMMIT");

        return user;

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};

// Reset Password
export const resetPassword = async (userId, newPasswordHash) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        const query = `
            UPDATE users
            SET password_hash = $1
            WHERE user_id = $2
            RETURNING user_id
        `;

        const result = await client.query(query, [
            newPasswordHash,
            userId
        ]);

        if (result.rowCount === 0) {
            await client.query("ROLLBACK");
            return false;
        }

        await client.query(`
            DELETE FROM refresh_tokens
            WHERE user_id = $1
        `, [userId]);

        await client.query("COMMIT");

        return true;

    } catch (error) {

        await client.query("ROLLBACK");
        throw error;

    } finally {

        client.release();
    }
};

// Delete Account
export const deleteAccount = async (userId) => {

    const query = `
        DELETE FROM users
        WHERE user_id = $1
        RETURNING user_id
    `;

    const result = await pool.query(query, [userId]);

    return result.rowCount > 0;
};

// Get All Accounts
export const getAllAccounts = async () => {

    const query = `
        SELECT
            user_id,
            fname,
            lname,
            username,
            role
        FROM users
        ORDER BY user_id ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};