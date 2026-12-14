const { test } = require("node:test");
const assert = require("node:assert/strict");

const BASE = "http://localhost:5000/api";

async function login(email) {
    const res = await fetch(`${BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email,
            password: "Test@12345"
        })
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.token);
    return { Authorization: `Bearer ${data.token}` };
}

test("Backend API tests", async (t) => {
    const headers = await login("test@example.com");
    const headers2 = await login("test2@example.com");

    await t.test("Reject missing token", async () => {
        const res = await fetch(`${BASE}/glucose`);
        assert.equal(res.status, 401);
    });

    await t.test("Reject invalid token", async () => {
        const res = await fetch(`${BASE}/glucose`, {
            headers: { Authorization: "Bearer invalid" }
        });
        assert.ok([401, 403].includes(res.status));
    });

    await t.test("Get glucose readings", async () => {
        const res = await fetch(`${BASE}/glucose`, { headers });
        assert.equal(res.status, 200);
    });

    for (const period of [
        "daily",
        "month-to-date",
        "previous-month"
    ]) {
        await t.test(`${period} report`, async () => {
            const res = await fetch(
                `${BASE}/reports/${period}`, { headers }
            );
            assert.equal(res.status, 200);

            const data = await res.json();
            assert.ok(data.summary);
            assert.ok(Array.isArray(data.readings));

            if (period === "previous-month") {
                assert.ok(data.summary.total_readings > 0);
            }
        });
    }

    await t.test("Reject unauthorized delete", async () => {
        const res = await fetch(`${BASE}/glucose/2`, {
            method: "DELETE",
            headers: headers2
        });
        assert.equal(res.status, 404);
    });
});