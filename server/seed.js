const pool = require("./db");

async function seed() {
    try {
        const user = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            ["test@example.com"]
        );

        if (!user.rows.length) {
            throw new Error("Test user not found");
        }

        const userId = user.rows[0].id;

        await pool.query(`
            INSERT INTO glucose_readings
            (user_id, glucose_level, reading_type,
             reading_date, notes)
            SELECT $1, 125, 'Morning (fasting)',
                (DATE_TRUNC('month', CURRENT_DATE)
                - INTERVAL '1 day')::date,
                'Seed sample'
            WHERE NOT EXISTS (
                SELECT 1 FROM glucose_readings
                WHERE user_id = $1
                AND notes = 'Seed sample'
            )
        `, [userId]);

        console.log("Seed data inserted successfully");

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

seed();