
import { useState, useEffect } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from "recharts";

import "./App.css";

function App() {
  // Prediction form
  const [form, setForm] = useState({
    keyword: "best running shoes",
    campaign_type: "Generic",
    budget: 500,
    cpc: 2,
    impressions: 5000,
    previous_ctr: 0.05
  });

  // Prediction states
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Campaign analysis states
  const [campaignData, setCampaignData] = useState([]);
  const [analysisLoading, setAnalysisLoading] = useState(true);

  // Keyword analysis states
  const [keywordData, setKeywordData] = useState([]);
  const [keywordLoading, setKeywordLoading] = useState(true);

  // Campaign metrics states
  const [campaignMetrics, setCampaignMetrics] = useState([]);
  const [metricsLoading, setMetricsLoading] = useState(true);

  // Model evaluation states
  const [evaluationData, setEvaluationData] = useState(null);
  const [evaluationLoading, setEvaluationLoading] = useState(true);
  const [evaluationError, setEvaluationError] = useState("");

  // Load campaign analysis
  useEffect(() => {
    fetch("http://127.0.0.1:5000/api/campaign-analysis")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load campaign analysis");
        }
        return response.json();
      })
      .then((data) => setCampaignData(data))
      .catch((err) => console.error(err))
      .finally(() => setAnalysisLoading(false));
  }, []);

  // Load keyword analysis
  useEffect(() => {
    fetch("http://127.0.0.1:5000/api/keyword-analysis")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load keyword analysis");
        }
        return response.json();
      })
      .then((data) => setKeywordData(data))
      .catch((err) => console.error(err))
      .finally(() => setKeywordLoading(false));
  }, []);

  // Load campaign metrics
  useEffect(() => {
    fetch("http://127.0.0.1:5000/api/campaign-metrics")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load campaign metrics");
        }
        return response.json();
      })
      .then((data) => setCampaignMetrics(data))
      .catch((err) => console.error(err))
      .finally(() => setMetricsLoading(false));
  }, []);

  // Load model evaluation
  useEffect(() => {
    fetch("http://127.0.0.1:5000/api/model-evaluation")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load model evaluation");
        }
        return response.json();
      })
      .then((data) => {
        setEvaluationData(data);
      })
      .catch((err) => {
        console.error(err);
        setEvaluationError(err.message);
      })
      .finally(() => {
        setEvaluationLoading(false);
      });
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value
    });
  };

  // Generate prediction
  const handlePredict = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        "http://127.0.0.1:5000/api/predict",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Prediction failed");
      }

      setResult({
        clicks: Number(
          data.predicted_clicks ?? data.clicks
        ),
        conversions: Number(
          data.predicted_conversions ?? data.conversions
        ),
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

  // Prediction graph data
  const predictionChartData = result
    ? [
        {
          name: "Prediction",
          clicks: result.clicks,
          conversions: result.conversions
        }
      ]
    : [];

  // Find campaign used in latest prediction
  const selectedCampaign = campaignData.find(
    (item) => item.campaign_type === result?.campaign_type
  );

  // Comparison graph data
  const comparisonData =
    result && selectedCampaign
      ? [
          {
            name: "Clicks",
            Prediction: result.clicks,
            "Dataset Average": selectedCampaign.clicks
          },
          {
            name: "Conversions",
            Prediction: result.conversions,
            "Dataset Average": selectedCampaign.conversions
          }
        ]
      : [];

  // Calculate predicted CTR
  const predictedCTR =
    result && result.impressions > 0
      ? (result.clicks / result.impressions) * 100
      : 0;

  // Calculate conversion rate
  const conversionRate =
    result && result.clicks > 0
      ? (result.conversions / result.clicks) * 100
      : 0;

  // Find campaign benchmarks
  const selectedMetrics = campaignMetrics.find(
    (item) => item.campaign_type === result?.campaign_type
  );

  // Compare predicted CTR with campaign average
  const ctrStatus = selectedMetrics
    ? predictedCTR >= selectedMetrics.ctr
      ? "Above Average"
      : "Below Average"
    : "Not Available";

  // Compare conversion rate with campaign average
  const conversionStatus = selectedMetrics
    ? conversionRate >= selectedMetrics.conversion_rate
      ? "Above Average"
      : "Below Average"
    : "Not Available";

  // Model evaluation chart data
  const evaluationChartData = evaluationData
    ? [
        {
          name: "Clicks",
          "R2 Score": evaluationData.clicks.r2
        },
        {
          name: "Conversions",
          "R2 Score": evaluationData.conversions.r2
        }
      ]
    : [];

  return (
    <div className="app">

      {/* Sidebar */}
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

      {/* Main Content */}
      <main className="main-content">

        {/* Header */}
        <header className="header">
          <div>
            <h1>SEM Performance Dashboard</h1>
            <p>
              Analyze campaign performance and predict marketing
              results using Machine Learning.
            </p>
          </div>
        </header>

        {/* Prediction Form */}
        <section className="prediction-section">
          <h2>Campaign Prediction</h2>

          <p>
            Enter campaign details to predict clicks and conversions.
          </p>

          <form onSubmit={handlePredict}>
            <div className="form-grid">

              <div className="form-group">
                <label>Keyword</label>
                <input
                  type="text"
                  name="keyword"
                  value={form.keyword}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Campaign Type</label>
                <select
                  name="campaign_type"
                  value={form.campaign_type}
                  onChange={handleChange}
                >
                  <option value="Brand">Brand</option>
                  <option value="Generic">Generic</option>
                  <option value="Competitor">Competitor</option>
                  <option value="Retargeting">Retargeting</option>
                </select>
              </div>

              <div className="form-group">
                <label>Budget</label>
                <input
                  type="number"
                  name="budget"
                  value={form.budget}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>

              <div className="form-group">
                <label>Cost Per Click (CPC)</label>
                <input
                  type="number"
                  name="cpc"
                  value={form.cpc}
                  onChange={handleChange}
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>

              <div className="form-group">
                <label>Impressions</label>
                <input
                  type="number"
                  name="impressions"
                  value={form.impressions}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>

              <div className="form-group">
                <label>Previous CTR</label>
                <input
                  type="number"
                  name="previous_ctr"
                  value={form.previous_ctr}
                  onChange={handleChange}
                  min="0"
                  max="1"
                  step="0.0001"
                  required
                />
              </div>

            </div>

            <button type="submit" disabled={loading}>
              {loading
                ? "Generating Prediction..."
                : "Generate Prediction"}
            </button>
          </form>

          {error && (
            <p className="error">{error}</p>
          )}
        </section>

        {/* Prediction Results */}
        {result && (
          <section className="results-section">

            <h2>Prediction Results</h2>

            <p>
              Keyword: <strong>{result.keyword}</strong>
            </p>

            <p>
              Campaign Type: <strong>{result.campaign_type}</strong>
            </p>

            {/* Metric Cards */}
            <div className="results-grid">

              <div className="result-card clicks-card">
                <h3>Predicted Clicks</h3>
                <h2>{result.clicks.toFixed(2)}</h2>
              </div>

              <div className="result-card conversions-card">
                <h3>Predicted Conversions</h3>
                <h2>{result.conversions.toFixed(2)}</h2>
              </div>

              <div className="result-card ctr-card">
                <h3>Predicted CTR</h3>
                <h2>{predictedCTR.toFixed(2)}%</h2>
              </div>

              <div className="result-card rate-card">
                <h3>Conversion Rate</h3>
                <h2>{conversionRate.toFixed(2)}%</h2>
              </div>

            </div>

            {/* Campaign Performance Status */}
            <div className="status-section">
              <h2>Campaign Performance Status</h2>

              {metricsLoading ? (
                <p>Loading campaign benchmarks...</p>
              ) : selectedMetrics ? (

                <div className="status-grid">

                  <div className="status-card">
                    <h3>CTR Performance</h3>

                    <h2
                      className={
                        ctrStatus === "Above Average"
                          ? "status-good"
                          : "status-low"
                      }
                    >
                      {ctrStatus}
                    </h2>

                    <p>
                      Your CTR: {predictedCTR.toFixed(2)}%
                    </p>

                    <p>
                      Campaign Average:{" "}
                      {selectedMetrics.ctr.toFixed(2)}%
                    </p>
                  </div>

                  <div className="status-card">
                    <h3>Conversion Performance</h3>

                    <h2
                      className={
                        conversionStatus === "Above Average"
                          ? "status-good"
                          : "status-low"
                      }
                    >
                      {conversionStatus}
                    </h2>

                    <p>
                      Your Rate: {conversionRate.toFixed(2)}%
                    </p>

                    <p>
                      Campaign Average:{" "}
                      {selectedMetrics.conversion_rate.toFixed(2)}%
                    </p>
                  </div>

                </div>

              ) : (
                <p>Campaign benchmark data is unavailable.</p>
              )}
            </div>

            {/* Prediction Graph */}
            <div className="chart-section">
              <h2>Prediction Results Graph</h2>

              <p>
                Clicks and conversions predicted by the Random Forest model.
              </p>

              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={predictionChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />

                    <Bar
                      dataKey="clicks"
                      name="Predicted Clicks"
                      fill="#2563eb"
                      radius={[5, 5, 0, 0]}
                    />

                    <Bar
                      dataKey="conversions"
                      name="Predicted Conversions"
                      fill="#16a34a"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Live Campaign Comparison */}
            <div className="chart-section">
              <h2>Live Campaign Prediction Comparison</h2>

              <p>
                Latest prediction compared with the dataset average for
                {` ${result.campaign_type}`} campaigns.
              </p>

              <div className="chart-container">
                {selectedCampaign ? (

                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={comparisonData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />

                      <Bar
                        dataKey="Prediction"
                        name="Your Prediction"
                        fill="#2563eb"
                        radius={[5, 5, 0, 0]}
                      />

                      <Bar
                        dataKey="Dataset Average"
                        name="Campaign Average"
                        fill="#f59e0b"
                        radius={[5, 5, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>

                ) : (
                  <p>Campaign comparison data is unavailable.</p>
                )}
              </div>
            </div>

          </section>
        )}

        {/* Model Evaluation */}
        <section className="chart-section evaluation-section">

          <h2>Random Forest Model Evaluation</h2>

          <p>
            Evaluation of the model using the testing dataset.
          </p>

          {evaluationLoading ? (
            <p>Loading model evaluation...</p>
          ) : evaluationError ? (
            <p className="error">
              {evaluationError}
            </p>
          ) : evaluationData ? (

            <>
              {/* Clicks Evaluation */}
              <h3>Clicks Prediction Performance</h3>

              <div className="results-grid evaluation-grid">

                <div className="result-card clicks-card">
                  <h3>MAE</h3>
                  <h2>{evaluationData.clicks.mae}</h2>
                </div>

                <div className="result-card conversions-card">
                  <h3>MSE</h3>
                  <h2>{evaluationData.clicks.mse}</h2>
                </div>

                <div className="result-card ctr-card">
                  <h3>RMSE</h3>
                  <h2>{evaluationData.clicks.rmse}</h2>
                </div>

                <div className="result-card rate-card">
                  <h3>R² Score</h3>
                  <h2>{evaluationData.clicks.r2}</h2>
                </div>

              </div>

              {/* Conversions Evaluation */}
              <h3>Conversions Prediction Performance</h3>

              <div className="results-grid evaluation-grid">

                <div className="result-card clicks-card">
                  <h3>MAE</h3>
                  <h2>{evaluationData.conversions.mae}</h2>
                </div>

                <div className="result-card conversions-card">
                  <h3>MSE</h3>
                  <h2>{evaluationData.conversions.mse}</h2>
                </div>

                <div className="result-card ctr-card">
                  <h3>RMSE</h3>
                  <h2>{evaluationData.conversions.rmse}</h2>
                </div>

                <div className="result-card rate-card">
                  <h3>R² Score</h3>
                  <h2>{evaluationData.conversions.r2}</h2>
                </div>

              </div>

              {/* R2 Comparison Graph */}
              <h3>Model R² Score Comparison</h3>

              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={evaluationChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis
                      domain={[0, 1]}
                      tickFormatter={(value) =>
                        `${(value * 100).toFixed(0)}%`
                      }
                    />
                    <Tooltip
                      formatter={(value) =>
                        `${(value * 100).toFixed(0)}%`
                      }
                    />
                    <Legend />

                    <Bar
                      dataKey="R2 Score"
                      name="R² Score"
                      fill="#8b5cf6"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <p className="chart-note">
                Clicks R²: 0.80 (80% of variation explained).
                Conversions R²: 0.59 (59% of variation explained).
                R² is a regression evaluation metric, not classification accuracy.
              </p>

            </>

          ) : (
            <p>Model evaluation data is unavailable.</p>
          )}

        </section>

        {/* Campaign Performance Analysis */}
        <section className="chart-section">

          <h2>Campaign Performance Analysis</h2>

          <p>
            Average clicks and conversions for each campaign type
            in the dataset.
          </p>

          <div className="chart-container">

            {analysisLoading ? (
              <p>Loading campaign analysis...</p>
            ) : campaignData.length > 0 ? (

              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={campaignData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="campaign_type" />
                  <YAxis />
                  <Tooltip />
                  <Legend />

                  <Bar
                    dataKey="clicks"
                    name="Average Clicks"
                    fill="#3b82f6"
                    radius={[5, 5, 0, 0]}
                  />

                  <Bar
                    dataKey="conversions"
                    name="Average Conversions"
                    fill="#10b981"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>

            ) : (
              <p>No campaign data available.</p>
            )}

          </div>

          <p className="chart-note">
            This graph shows dataset averages and does not change
            with individual prediction inputs.
          </p>

        </section>

        {/* Keyword Performance Analysis */}
        <section className="chart-section">

          <h2>Keyword Performance Analysis</h2>

          <p>
            Average clicks and conversions generated by each keyword
            in the dataset.
          </p>

          <div className="chart-container">

            {keywordLoading ? (
              <p>Loading keyword analysis...</p>
            ) : keywordData.length > 0 ? (

              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={keywordData}
                  margin={{
                    top: 10,
                    right: 20,
                    left: 10,
                    bottom: 100
                  }}
                >

                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis
                    dataKey="keyword"
                    angle={-40}
                    textAnchor="end"
                    interval={0}
                    height={120}
                    tick={{ fontSize: 11 }}
                  />

                  <YAxis />
                  <Tooltip />
                  <Legend />

                  <Bar
                    dataKey="clicks"
                    name="Average Clicks"
                    fill="#8b5cf6"
                    radius={[5, 5, 0, 0]}
                  />

                  <Bar
                    dataKey="conversions"
                    name="Average Conversions"
                    fill="#f97316"
                    radius={[5, 5, 0, 0]}
                  />

                </BarChart>
              </ResponsiveContainer>

            ) : (
              <p>No keyword data available.</p>
            )}

          </div>

          <p className="chart-note">
            Keywords are sorted by average conversions, from highest
            to lowest.
          </p>

        </section>

      </main>
    </div>
  );
}

export default App;
