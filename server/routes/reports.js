const express = require("express");
const router = express.Router();
const pool = require("../db");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/:period", authMiddleware, async (req, res) => {
  try {
    const { period } = req.params;
    const userId = req.user.id;

    const filters = {
      daily: `reading_date = CURRENT_DATE`,

      "month-to-date": `
        reading_date >= DATE_TRUNC('month', CURRENT_DATE)::date
        AND reading_date <= CURRENT_DATE
      `,

      "previous-month": `
        reading_date >= (DATE_TRUNC('month', CURRENT_DATE)
        - INTERVAL '1 month')::date
        AND reading_date < DATE_TRUNC('month', CURRENT_DATE)::date
      `
    };

    if (!Object.prototype.hasOwnProperty.call(filters, period)) {
      return res.status(400).json({
        message: "Invalid report period"
      });
    }

    const filter = filters[period];

    const summary = await pool.query(
      `SELECT
        COUNT(*)::int AS total_readings,
        ROUND(AVG(glucose_level), 2) AS average_glucose,
        MIN(glucose_level) AS minimum_glucose,
        MAX(glucose_level) AS maximum_glucose
       FROM glucose_readings
       WHERE user_id = $1 AND ${filter}`,
      [userId]
    );

    const readings = await pool.query(
      `SELECT id, glucose_level, reading_type,
              reading_date, notes
       FROM glucose_readings
       WHERE user_id = $1 AND ${filter}
       ORDER BY reading_date ASC, id ASC`,
      [userId]
    );

    res.json({
      period,
      summary: summary.rows[0],
      readings: readings.rows
    });

  } catch (error) {
    console.error("Report error:", error);
    res.status(500).json({
      message: "Failed to generate report"
    });
  }
});

module.exports = router;