import { useState, useEffect } from "react";
import "./App.css";

const API = import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

const today = () => new Date().toLocaleDateString("en-CA");

const emptyForm = () => ({
  glucose_level: "",
  reading_type: "Morning (fasting)",
  reading_date: today(),
  notes: ""
});

export default function App() {
  const [token, setToken] = useState(
    sessionStorage.getItem("token") || ""
  );
  const [register, setRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [readings, setReadings] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [period, setPeriod] = useState("daily");
  const [report, setReport] = useState(null);

  async function request(path, method = "GET", body) {
    const res = await fetch(`${API}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {})
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || data.error || "Request failed");
    }

    return data;
  }

  async function authenticate(e) {
    e.preventDefault();
    setMessage("");

    try {
      const data = await request(
        register ? "/auth/register" : "/auth/login",
        "POST",
        register ? { name, email, password } : { email, password }
      );

      if (register) {
        setRegister(false);
        setMessage("Registration successful. Please login.");
      } else {
        sessionStorage.setItem("token", data.token);
        setToken(data.token);
        setPassword("");
      }
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function loadReadings() {
    try {
      const data = await request("/glucose");
      setReadings(Array.isArray(data) ? data : data.readings || []);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function loadReport() {
    try {
      setReport(await request(`/reports/${period}`));
    } catch (error) {
      setReport(null);
      setMessage(error.message);
    }
  }

  useEffect(() => {
    if (token) {
      loadReadings();
      loadReport();
    }
  }, [token, period]);

  async function saveReading(e) {
    e.preventDefault();

    try {
      await request(
        editId ? `/glucose/${editId}` : "/glucose",
        editId ? "PUT" : "POST",
        {
          ...form,
          glucose_level: Number(form.glucose_level)
        }
      );

      setMessage(editId ? "Reading updated" : "Reading added");
      setForm(emptyForm());
      setEditId(null);
      await loadReadings();
      await loadReport();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function editReading(reading) {
    setEditId(reading.id);
    setForm({
      glucose_level: reading.glucose_level,
      reading_type: reading.reading_type,
      reading_date: reading.reading_date.slice(0, 10),
      notes: reading.notes || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteReading(id) {
    if (!window.confirm("Delete this reading?")) return;

    try {
      await request(`/glucose/${id}`, "DELETE");
      setMessage("Reading deleted");
      await loadReadings();
      await loadReport();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function logout() {
    sessionStorage.removeItem("token");
    setToken("");
    setReadings([]);
    setReport(null);
    setForm(emptyForm());
    setEditId(null);
    setMessage("");
  }

  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="logo">♥ Sweety</div>
          <p>Personal Glucose Tracker</p>
          <h2>{register ? "Create Account" : "Welcome Back"}</h2>

          <form onSubmit={authenticate}>
            {register && (
              <input placeholder="Full name" value={name}
                onChange={e => setName(e.target.value)} required />
            )}

            <input type="email" placeholder="Email address"
              value={email} onChange={e => setEmail(e.target.value)}
              required />

            <input type="password" placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required />

            <button type="submit">
              {register ? "Register" : "Login"}
            </button>
          </form>

          {message && <p className="message">{message}</p>}

          <button className="secondary" onClick={() => {
            setRegister(!register);
            setMessage("");
          }}>
            {register ? "Back to Login" : "Create an Account"}
          </button>
        </div>
      </div>
    );
  }

  const summary = report?.summary || {};

  return (
    <div className="dashboard">
      <header>
        <div>
          <div className="logo">♥ Sweety</div>
          <small>Personal Glucose Tracker</small>
        </div>
        <button className="secondary" onClick={logout}>Logout</button>
      </header>

      <main>
        <h1>Glucose Dashboard</h1>
        <p>Track and manage your glucose readings.</p>

        {message && <div className="message">{message}</div>}

        <section className="panel">
          <h2>{editId ? "Edit Reading" : "Add Glucose Reading"}</h2>

          <form className="reading-form" onSubmit={saveReading}>
            <label>Glucose Level (mg/dL)
              <input type="number" min="0.01" max="9999.99"
                step="0.01" required value={form.glucose_level}
                onChange={e => setForm({
                  ...form, glucose_level: e.target.value
                })} />
            </label>

            <label>Reading Type
              <select value={form.reading_type}
                onChange={e => setForm({
                  ...form, reading_type: e.target.value
                })}>
                {[
                  "Morning (fasting)",
                  "Before breakfast",
                  "After breakfast",
                  "Before lunch",
                  "After lunch",
                  "Before dinner",
                  "After dinner",
                  "Bedtime",
                  "Random"
                ].map(type => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </label>

            <label>Date
              <input type="date" required value={form.reading_date}
                onChange={e => setForm({
                  ...form, reading_date: e.target.value
                })} />
            </label>

            <label>Notes
              <input placeholder="Optional notes" value={form.notes}
                onChange={e => setForm({
                  ...form, notes: e.target.value
                })} />
            </label>

            <button type="submit">
              {editId ? "Update Reading" : "Add Reading"}
            </button>

            {editId && (
              <button type="button" className="secondary"
                onClick={() => {
                  setEditId(null);
                  setForm(emptyForm());
                }}>
                Cancel
              </button>
            )}
          </form>
        </section>

        <section className="panel">
          <div className="section-heading">
            <h2>Glucose Reports</h2>

            <select value={period}
              onChange={e => setPeriod(e.target.value)}>
              <option value="daily">Daily</option>
              <option value="month-to-date">Month to Date</option>
              <option value="previous-month">Previous Month</option>
            </select>
          </div>

          <div className="stats">
            {[
              ["Total Readings", summary.total_readings],
              ["Average (mg/dL)", summary.average_glucose],
              ["Minimum (mg/dL)", summary.minimum_glucose],
              ["Maximum (mg/dL)", summary.maximum_glucose]
            ].map(([label, value]) => (
              <div className="stat" key={label}>
                <span>{label}</span>
                <strong>{value ?? "—"}</strong>
              </div>
            ))}
          </div>

          <h3>Glucose Trend</h3>

          <div className="chart">
            {report?.readings?.length ? (
              report.readings.map(r => (
                <div className="bar-item" key={r.id}>
                  <small>{r.glucose_level}</small>
                  <div className="bar" style={{
                    height: `${Number(r.glucose_level) /
                      Math.max(...report.readings.map(
                        item => Number(item.glucose_level)
                      ), 1) * 130}px`
                  }} />
                  <small>{r.reading_date.slice(5, 10)}</small>
                </div>
              ))
            ) : <p>No readings for this period.</p>}
          </div>
        </section>

        <section className="panel">
          <h2>Reading History</h2>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Glucose</th>
                  <th>Type</th>
                  <th>Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {readings.map(r => (
                  <tr key={r.id}>
                    <td>{r.reading_date.slice(0, 10)}</td>
                    <td>{r.glucose_level} mg/dL</td>
                    <td>{r.reading_type}</td>
                    <td>{r.notes || "—"}</td>
                    <td>
                      <button className="edit"
                        onClick={() => editReading(r)}>Edit</button>
                      <button className="delete"
                        onClick={() => deleteReading(r.id)}>Delete</button>
                    </td>
                  </tr>
                ))}

                {!readings.length && (
                  <tr><td colSpan="5">No readings available.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer>Sweety Glucose Tracker</footer>
    </div>
  );
}