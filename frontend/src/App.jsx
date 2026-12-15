import { useState, useEffect, useRef } from "react";
import Scene from "./Scene";
import Chart3D from "./Chart3D";
import Robot from "./Robot";
import "./App.css";

const API = "http://127.0.0.1:5000/api";
const CLICKS = "#22d3ee";
const CONV = "#e879f9";

// Fetch helper for the GET endpoints
function useApi(path) {
  const [s, set] = useState({ data: null, loading: true, error: "" });
  useEffect(() => {
    fetch(`${API}/${path}`)
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load ${path}`);
        return r.json();
      })
      .then((data) => set({ data, loading: false, error: "" }))
      .catch((e) => set({ data: null, loading: false, error: e.message }));
  }, [path]);
  return s;
}

// Card that tilts toward the mouse
function Tilt({ children, className = "" }) {
  const [t, setT] = useState("");
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    setT(`perspective(700px) rotateX(${-y * 14}deg) rotateY(${x * 14}deg) translateZ(10px)`);
  };
  return (
    <div className={`tilt ${className}`} style={{ transform: t }} onMouseMove={move} onMouseLeave={() => setT("")}>
      {children}
    </div>
  );
}

const Stat = ({ label, value, tone }) => (
  <Tilt className={`result-card ${tone}`}>
    <h3>{label}</h3>
    <h2>{value}</h2>
  </Tilt>
);

function ChartCard({ title, text, state, note, children }) {
  const empty = !state.data || state.data.length === 0;
  return (
    <section className="chart-section">
      <h2>{title}</h2>
      <p>{text}</p>
      {state.loading ? <p>Loading…</p> : state.error ? <p className="error">{state.error}</p> : empty ? <p>No data available.</p> : children}
      {note && <p className="chart-note">{note}</p>}
    </section>
  );
}

function App() {
  const [form, setForm] = useState({
    keyword: "best running shoes",
    campaign_type: "Generic",
    budget: 500,
    cpc: 2,
    impressions: 5000,
    previous_ctr: 0.05
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Robot click helper: flies to the button, presses it, then the prediction runs
  const [bot, setBot] = useState(null);
  const [pressed, setPressed] = useState(false);
  const btnRef = useRef();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (bot) return;
    const r = btnRef.current.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const away = { x: window.innerWidth + 150, y: cy - 250 };
    setBot({ ...away, tap: false });
    await sleep(60);
    setBot({ x: cx - 38, y: cy - 81, tap: false }); // fly in above the button
    await sleep(1100);
    setBot((b) => ({ ...b, tap: true })); // press down
    setPressed(true);
    await sleep(260);
    setPressed(false);
    setBot((b) => ({ ...b, tap: false }));
    await runPredict();
    await sleep(500);
    setBot({ ...away, tap: false }); // fly away
    await sleep(1000);
    setBot(null);
  };

  const campaigns = useApi("campaign-analysis");
  const keywords = useApi("keyword-analysis");
  const metrics = useApi("campaign-metrics");
  const evaluation = useApi("model-evaluation");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const runPredict = async () => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch(`${API}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Prediction failed");
      setResult({
        clicks: Number(data.predicted_clicks ?? data.clicks),
        conversions: Number(data.predicted_conversions ?? data.conversions),
        impressions: Number(form.impressions),
        keyword: form.keyword,
        campaign_type: form.campaign_type
      });
    } catch (err) {
      setError(err.message || "Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  const selectedCampaign = (campaigns.data ?? []).find((c) => c.campaign_type === result?.campaign_type);
  const selectedMetrics = (metrics.data ?? []).find((c) => c.campaign_type === result?.campaign_type);
  const predictedCTR = result && result.impressions > 0 ? (result.clicks / result.impressions) * 100 : 0;
  const conversionRate = result && result.clicks > 0 ? (result.conversions / result.clicks) * 100 : 0;
  const status = (mine, avg) => (avg == null ? "Not Available" : mine >= avg ? "Above Average" : "Below Average");

  const comparison = selectedCampaign && [
    { name: "Clicks", Prediction: result.clicks, Average: selectedCampaign.clicks },
    { name: "Conversions", Prediction: result.conversions, Average: selectedCampaign.conversions }
  ];

  const ev = evaluation.data;
  const fields = [
    ["Campaign Type", "campaign_type"],
    ["Budget", "budget"],
    ["Cost Per Click (CPC)", "cpc"],
    ["Impressions", "impressions"],
    ["Previous CTR", "previous_ctr"]
  ];
  const inputProps = {
    budget: { type: "number", min: "0" },
    cpc: { type: "number", min: "0.01", step: "0.01" },
    impressions: { type: "number", min: "1" },
    previous_ctr: { type: "number", min: "0", max: "1", step: "0.0001" }
  };

  return (
    <div className="app">
      <Scene />
      {bot && (
        <div className="bot-helper" style={{ left: bot.x, top: bot.y }}>
          <Robot helper tap={bot.tap} />
        </div>
      )}

      <aside className="sidebar">
        <h2>SEM AI</h2>
        <div className="sidebar-menu">
          <p>Dashboard</p>
          <p>Campaign Analysis</p>
          <p>Keyword Analysis</p>
          <p>Prediction</p>
          <p>Model Evaluation</p>
        </div>
        <div className="sidebar-footer">
          <p>AI Based SEM System</p>
          <small>Random Forest Model</small>
        </div>
      </aside>

      <main className="main-content">
        <header className="header">
          <div>
            <h1>SEM Performance Dashboard</h1>
            <p>Analyze campaign performance and predict marketing results using Machine Learning.</p>
          </div>
          <div className="header-robot"><Robot /></div>
        </header>

        <section className="prediction-section">
          <h2>Campaign Prediction</h2>
          <p>Enter campaign details to predict clicks and conversions.</p>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Keyword</label>
                <input type="text" name="keyword" value={form.keyword} onChange={handleChange} required />
              </div>
              {fields.map(([label, name]) => (
                <div className="form-group" key={name}>
                  <label>{label}</label>
                  {name === "campaign_type" ? (
                    <select name={name} value={form[name]} onChange={handleChange}>
                      {["Brand", "Generic", "Competitor", "Retargeting"].map((o) => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input name={name} value={form[name]} onChange={handleChange} required {...inputProps[name]} />
                  )}
                </div>
              ))}
            </div>
            <button ref={btnRef} type="submit" className={pressed ? "pressed" : ""} disabled={loading || !!bot}>
              {loading ? "Generating Prediction..." : "Generate Prediction"}
            </button>
          </form>
          {error && <p className="error">{error}</p>}
        </section>

        {result && (
          <section className="results-section">
            <h2>Prediction Results</h2>
            <p>Keyword: <strong>{result.keyword}</strong></p>
            <p>Campaign Type: <strong>{result.campaign_type}</strong></p>

            <div className="results-grid">
              <Stat tone="clicks-card" label="Predicted Clicks" value={result.clicks.toFixed(2)} />
              <Stat tone="conversions-card" label="Predicted Conversions" value={result.conversions.toFixed(2)} />
              <Stat tone="ctr-card" label="Predicted CTR" value={`${predictedCTR.toFixed(2)}%`} />
              <Stat tone="rate-card" label="Conversion Rate" value={`${conversionRate.toFixed(2)}%`} />
            </div>

            <div className="status-section">
              <h2>Campaign Performance Status</h2>
              {metrics.loading ? <p>Loading campaign benchmarks...</p> : selectedMetrics ? (
                <div className="status-grid">
                  {[
                    ["CTR Performance", predictedCTR, selectedMetrics.ctr, "Your CTR", "Campaign Average"],
                    ["Conversion Performance", conversionRate, selectedMetrics.conversion_rate, "Your Rate", "Campaign Average"]
                  ].map(([title, mine, avg, a, b]) => {
                    const s = status(mine, avg);
                    return (
                      <Tilt key={title} className="status-card">
                        <h3>{title}</h3>
                        <h2 className={s === "Above Average" ? "status-good" : "status-low"}>{s}</h2>
                        <p>{a}: {mine.toFixed(2)}%</p>
                        <p>{b}: {avg.toFixed(2)}%</p>
                      </Tilt>
                    );
                  })}
                </div>
              ) : <p>Campaign benchmark data is unavailable.</p>}
            </div>

            <div className="chart-section">
              <h2>Prediction Results Graph</h2>
              <p>Clicks and conversions predicted by the Random Forest model.</p>
              <Chart3D
                data={[{ name: "Prediction", clicks: result.clicks, conversions: result.conversions }]}
                series={[
                  { key: "clicks", name: "Predicted Clicks", color: CLICKS },
                  { key: "conversions", name: "Predicted Conversions", color: CONV }
                ]}
                format={(v) => v.toFixed(2)}
              />
            </div>

            <div className="chart-section">
              <h2>Live Campaign Prediction Comparison</h2>
              <p>Latest prediction compared with the dataset average for {result.campaign_type} campaigns.</p>
              {comparison ? (
                <Chart3D
                  data={comparison}
                  series={[
                    { key: "Prediction", name: "Your Prediction", color: CLICKS },
                    { key: "Average", name: "Campaign Average", color: "#fbbf24" }
                  ]}
                  format={(v) => v.toFixed(2)}
                />
              ) : <p>Campaign comparison data is unavailable.</p>}
            </div>
          </section>
        )}

        <ChartCard
          title="Random Forest Model Evaluation"
          text="Evaluation of the model using the testing dataset."
          state={{ ...evaluation, data: ev ? [ev] : null }}
          note={ev && `Clicks R²: ${(ev.clicks.r2 * 100).toFixed(0)}% of variation explained. Conversions R²: ${(ev.conversions.r2 * 100).toFixed(0)}%. R² is a regression metric, not classification accuracy.`}
        >
          {ev && (
            <>
              {["clicks", "conversions"].map((k) => (
                <div key={k}>
                  <h3>{k === "clicks" ? "Clicks" : "Conversions"} Prediction Performance</h3>
                  <div className="results-grid">
                    {[["MAE", "mae", "clicks-card"], ["MSE", "mse", "conversions-card"], ["RMSE", "rmse", "ctr-card"], ["R² Score", "r2", "rate-card"]].map(([l, f, tone]) => (
                      <Stat key={f} tone={tone} label={l} value={ev[k][f]} />
                    ))}
                  </div>
                </div>
              ))}
              <h3>Model R² Score Comparison</h3>
              <Chart3D
                max={1}
                data={[{ name: "Clicks", r2: ev.clicks.r2 }, { name: "Conversions", r2: ev.conversions.r2 }]}
                series={[{ key: "r2", name: "R² Score", color: "#a78bfa" }]}
                format={(v) => `${(v * 100).toFixed(0)}%`}
              />
            </>
          )}
        </ChartCard>

        <ChartCard
          title="Campaign Performance Analysis"
          text="Average clicks and conversions for each campaign type in the dataset."
          state={campaigns}
          note="This graph shows dataset averages and does not change with individual prediction inputs."
        >
          <Chart3D
            data={(campaigns.data ?? []).map((c) => ({ name: c.campaign_type, ...c }))}
            series={[
              { key: "clicks", name: "Average Clicks", color: CLICKS },
              { key: "conversions", name: "Average Conversions", color: CONV }
            ]}
            format={(v) => v.toFixed(1)}
          />
        </ChartCard>

        <ChartCard
          title="Keyword Performance Analysis"
          text="Average clicks and conversions generated by each keyword in the dataset."
          state={keywords}
          note="Keywords are sorted by average conversions, from highest to lowest."
        >
          <Chart3D
            data={(keywords.data ?? []).map((k) => ({ name: k.keyword, ...k }))}
            series={[
              { key: "clicks", name: "Average Clicks", color: "#a78bfa" },
              { key: "conversions", name: "Average Conversions", color: "#fb923c" }
            ]}
            format={(v) => v.toFixed(1)}
          />
        </ChartCard>
      </main>
    </div>
  );
}

export default App;
