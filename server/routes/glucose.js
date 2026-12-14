const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/authMiddleware");
const { validateGlucose } = require("../utils/glucoseValidation");

const router = express.Router();

router.use(authMiddleware);

// Handle database errors
function handleError(error, req, res, message) {
    if (
        error.code === "23505" &&
        error.constraint === "unique_daily_slot"
    ) {
        return res.status(409).json({
            message: `You already have a ${req.body.reading_type} reading for this date. You can add only 4 readings per day.`
        });
    }

    console.error(error.message);

    return res.status(500).json({
        message
    });
}

// Add glucose reading
router.post("/", async (req, res) => {
    try {
        const validationError = validateGlucose(req.body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const {
            glucose_level,
            reading_type,
            reading_date,
            notes
        } = req.body;

        const result = await pool.query(
            `INSERT INTO glucose_readings
            (user_id, glucose_level, reading_type, reading_date, notes)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                req.user.id,
                Number(glucose_level),
                reading_type,
                reading_date,
                notes || null
            ]
        );

        res.status(201).json({
            message: "Glucose reading added successfully",
            reading: result.rows[0]
        });

    } catch (error) {
        handleError(error, req, res,
            "Failed to add glucose reading");
    }
});

// Get glucose readings
router.get("/", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM glucose_readings
            WHERE user_id = $1
            ORDER BY reading_date DESC, id DESC`,
            [req.user.id]
        );

        res.json(result.rows);

    } catch (error) {
        handleError(error, req, res,
            "Failed to fetch glucose readings");
    }
});

// Update glucose reading
router.put("/:id", async (req, res) => {
    try {
        const validationError = validateGlucose(req.body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const {
            glucose_level,
            reading_type,
            reading_date,
            notes
        } = req.body;

        const result = await pool.query(
            `UPDATE glucose_readings
            SET glucose_level = $1,
                reading_type = $2,
                reading_date = $3,
                notes = $4
            WHERE id = $5 AND user_id = $6
            RETURNING *`,
            [
                Number(glucose_level),
                reading_type,
                reading_date,
                notes || null,
                req.params.id,
                req.user.id
            ]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        res.json({
            message: "Reading updated successfully",
            reading: result.rows[0]
        });

    } catch (error) {
        handleError(error, req, res,
            "Failed to update reading");
    }
});

// Delete glucose reading
router.delete("/:id", async (req, res) => {
    try {
        const result = await pool.query(
            `DELETE FROM glucose_readings
            WHERE id = $1 AND user_id = $2
            RETURNING id`,
            [req.params.id, req.user.id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        res.json({
            message: "Reading deleted successfully"
        });

    } catch (error) {
        handleError(error, req, res,
            "Failed to delete reading");
    }
});

module.exports = router;