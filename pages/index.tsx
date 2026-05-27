import { useEffect, useState } from "react";
import Scanner from "../components/Scanner";

const meals = [
  "Meal1",
  "Meal2",
  "Meal3",
  "Meal4",
  "Meal5",
  "Meal6",
  "Meal7",
  "Meal8",
];

export default function Home() {
  const [meal, setMeal] = useState("Meal1");
  const [volunteer, setVolunteer] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [scannerActive, setScannerActive] = useState(false);
  const [result, setResult] = useState("Ready to scan");

  useEffect(() => {
    const saved = localStorage.getItem("volunteer");
    if (saved) {
      setVolunteer(saved);
    }
    setLoaded(true);
  }, []);

  const volunteerName = volunteer.trim();
  const canScan = loaded && Boolean(volunteerName);

  return (
    <div
      style={{
        padding: 20,
        textAlign: "center",
        fontFamily: "system-ui, sans-serif",
        minHeight: "100vh",
        backgroundColor: "#f4f4f5",
      }}
    >
      <div
        style={{
          maxWidth: 520,
          margin: "0 auto",
          background: "white",
          borderRadius: 16,
          padding: 24,
          boxShadow: "0 20px 50px rgba(0,0,0,0.08)",
        }}
      >
        <h1 style={{ marginBottom: 8 }}>Food QR Scanner</h1>
        <p style={{ color: "#555", marginTop: 0 }}>Select the meal, scan a QR, get instant validation.</p>

        <input
          placeholder="Volunteer"
          value={volunteer}
          onChange={(e) => {
            const value = e.target.value;
            setVolunteer(value);
            localStorage.setItem("volunteer", value.trim());
          }}
          style={{
            width: "100%",
            padding: "12px 14px",
            borderRadius: 10,
            border: "1px solid #ccc",
            marginTop: 12,
            fontSize: 16,
          }}
        />

        <select
          value={meal}
          onChange={(e) => {
            setMeal(e.target.value);
            setResult("Ready to scan");
          }}
          style={{
            width: "100%",
            padding: "12px 14px",
            borderRadius: 10,
            border: "1px solid #ccc",
            marginTop: 14,
            fontSize: 16,
          }}
        >
          {meals.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <button
          type="button"
          disabled={!canScan}
          onClick={() => {
            setScannerActive((value) => {
              const next = !value;
              setResult(next ? "Starting camera..." : "Scanner stopped");
              return next;
            });
          }}
          style={{
            width: "100%",
            padding: "13px 14px",
            borderRadius: 10,
            border: 0,
            marginTop: 14,
            fontSize: 16,
            fontWeight: 700,
            color: "white",
            background: scannerActive ? "#b91c1c" : "#166534",
            opacity: canScan ? 1 : 0.55,
          }}
        >
          {scannerActive ? "Stop Scan" : "Start Scan"}
        </button>

        {canScan && scannerActive ? (
          <Scanner meal={meal} volunteer={volunteerName} active={scannerActive} onStatus={setResult} />
        ) : (
          <div
            style={{
              marginTop: 20,
              padding: 16,
              border: "1px dashed #bbb",
              borderRadius: 10,
              color: "#555",
            }}
          >
            {canScan ? "Scanner is stopped." : "Enter volunteer name to start camera."}
          </div>
        )}

        <h2 style={{ marginTop: 20, minHeight: 38 }}>{result}</h2>
      </div>
    </div>
  );
}
