const VALID_SLOTS = [
    "Morning (fasting)",
    "After breakfast",
    "After lunch",
    "After dinner"
];

function validateGlucose(data) {
    const {
        glucose_level,
        reading_type,
        reading_date
    } = data;

    // Check required glucose value
    if (
        glucose_level === undefined ||
        glucose_level === null ||
        String(glucose_level).trim() === ""
    ) {
        return "Please enter a glucose value.";
    }

    // Check whole number and range
    const value = Number(glucose_level);

    if (
        !["number", "string"].includes(typeof glucose_level) ||
        !Number.isInteger(value) ||
        value < 40 ||
        value > 600
    ) {
        return "Value must be a whole number between 40 and 600 mg/dl.";
    }

    // Check reading slot
    if (!VALID_SLOTS.includes(reading_type)) {
        return "Please select a valid reading slot.";
    }

    // Check required date
    if (!reading_date) {
        return "Please select a date.";
    }

    // Check date format
    if (
        typeof reading_date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(reading_date)
    ) {
        return "Please enter a valid date.";
    }

    const date = new Date(reading_date);

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== reading_date
    ) {
        return "Please enter a valid date.";
    }

    // Get today's date in Indian timezone
    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    // Prevent future dates
    if (reading_date > today) {
        return "Date cannot be in the future.";
    }

    return null;
}

module.exports = {
    validateGlucose,
    VALID_SLOTS
};