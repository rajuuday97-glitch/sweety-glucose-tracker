-- Sweety Personal Glucose Tracker
-- PostgreSQL Database Schema

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS glucose_readings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    glucose_level NUMERIC NOT NULL,
    reading_type VARCHAR(50) NOT NULL,
    reading_date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CHECK (glucose_level > 0),

    CONSTRAINT glucose_slot_check
        CHECK (reading_type IN (
            'Morning (fasting)',
            'After breakfast',
            'After lunch',
            'After dinner'
        )),

    CONSTRAINT glucose_value_check
        CHECK (
            glucose_level >= 40
            AND glucose_level <= 600
            AND glucose_level = TRUNC(glucose_level)
        ),

    CONSTRAINT unique_daily_slot
        UNIQUE (user_id, reading_date, reading_type)
);

CREATE INDEX IF NOT EXISTS idx_glucose_user_date
ON glucose_readings (user_id, reading_date);