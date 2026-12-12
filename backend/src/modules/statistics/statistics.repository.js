import pool from "../../config/database.js";

// Get Admin Statistics

export const getAdminStatistics = async () => {

    const client = await pool.connect();

    try {

        await client.query(`
            BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY
        `);


        // Stored Procedure 1

        const usersResult = await client.query(`
            CALL sp_admin_users_summary(NULL::JSONB)
        `);


        // Stored Procedure 2

        const paymentsResult = await client.query(`
            CALL sp_admin_payments_summary(NULL::JSONB)
        `);


        // Stored Procedure 3

        const icuResult = await client.query(`
            CALL sp_admin_icu_summary(NULL::JSONB)
        `);


        // Stored Procedure 4

        const departmentsResult = await client.query(`
            CALL sp_admin_departments_report(NULL::JSONB)
        `);


        // Stored Procedure 5

        const roomsResult = await client.query(`
            CALL sp_admin_icu_rooms_report(NULL::JSONB)
        `);


        const users =
            usersResult.rows[0].report;

        const payments =
            paymentsResult.rows[0].report;

        const icu =
            icuResult.rows[0].report;

        const departments =
            departmentsResult.rows[0].report;

        const rooms =
            roomsResult.rows[0].report;


        await client.query("COMMIT");


        return {

            managerial: {

                users: users.users,

                salaries: users.salaries,

                payments: payments.summary,

                icu

            },

            detailed: {

                revenue_by_type:
                    payments.revenue_by_type,

                departments,

                icu_rooms: rooms

            }

        };


    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();

    }

};