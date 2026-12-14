
from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import joblib
from pathlib import Path
import joblib
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)

app = Flask(__name__)
CORS(app)

# Locate and load trained model
BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "sem_model.pkl"

model = joblib.load(MODEL_PATH)


# Prediction API
@app.route("/api/predict", methods=["POST"])
def predict():

    try:
        data = request.get_json()

        keyword = data["keyword"].lower()
        campaign_type = data["campaign_type"]
        budget = float(data["budget"])
        cpc = float(data["cpc"])
        impressions = int(data["impressions"])
        previous_ctr = float(data["previous_ctr"])

        if cpc <= 0 or budget < 0 or impressions <= 0:
            return jsonify({"error": "Invalid campaign values"}), 400

        if campaign_type not in [
            "Brand", "Generic", "Competitor", "Retargeting"
        ]:
            return jsonify({"error": "Invalid campaign type"}), 400

        # Identify keyword intent
        if any(word in keyword for word in
               ["buy", "cheap", "sale", "discount", "price", "affordable"]):
            intent = "transactional"

        elif any(word in keyword for word in
                 ["best", "review", "top"]):
            intent = "commercial"

        else:
            intent = "informational"

        # Extract keyword features
        word_count = len(keyword.split())

        is_brand = int(
            "nike" in keyword or "adidas" in keyword
        )

        has_price_word = int(any(
            word in keyword for word in
            ["cheap", "sale", "discount", "price", "affordable"]
        ))

        budget_per_cpc = budget / cpc

        # Prepare all 15 model features
        input_data = pd.DataFrame([{
            "budget": budget,
            "cpc": cpc,
            "impressions": impressions,
            "previous_ctr": previous_ctr,
            "word_count": word_count,
            "is_brand": is_brand,
            "has_price_word": has_price_word,
            "budget_per_cpc": budget_per_cpc,
            "search_intent_transactional": int(intent == "transactional"),
            "search_intent_commercial": int(intent == "commercial"),
            "search_intent_informational": int(intent == "informational"),
            "campaign_type_Brand": int(campaign_type == "Brand"),
            "campaign_type_Generic": int(campaign_type == "Generic"),
            "campaign_type_Competitor": int(campaign_type == "Competitor"),
            "campaign_type_Retargeting": int(campaign_type == "Retargeting")
        }])

        # Predict clicks and conversions
        prediction = model.predict(input_data)[0]

        clicks = max(0, round(prediction[0]))
        conversions = max(0, round(prediction[1]))

        return jsonify({
            "keyword": keyword,
            "predicted_clicks": clicks,
            "predicted_conversions": conversions
        })

    except (KeyError, TypeError, ValueError):
        return jsonify({"error": "Please provide valid campaign information"}), 400


# Test backend connection
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "Backend is running",
        "model": "Random Forest loaded"
    })

@app.route("/api/campaign-analysis", methods=["GET"])
def campaign_analysis():
    data_path = BASE_DIR / "data" / "sem_campaign_data.csv"

    if not data_path.exists():
        return jsonify({"error": "Dataset not found"}), 404

    df = pd.read_csv(data_path)

    analysis = (
        df.groupby("campaign_type")[["clicks", "conversions"]]
        .mean()
        .reset_index()
    )

    analysis["clicks"] = analysis["clicks"].round(2)
    analysis["conversions"] = analysis["conversions"].round(2)

    return jsonify(analysis.to_dict(orient="records"))



@app.route("/api/keyword-analysis", methods=["GET"])
def keyword_analysis():
    data_path = BASE_DIR / "data" / "sem_campaign_data.csv"

    if not data_path.exists():
        return jsonify({"error": "Dataset not found"}), 404

    df = pd.read_csv(data_path)

    analysis = (
        df.groupby("keyword")[["clicks", "conversions"]]
        .mean()
        .reset_index()
        .sort_values(by="conversions", ascending=False)
    )

    analysis["clicks"] = analysis["clicks"].round(2)
    analysis["conversions"] = analysis["conversions"].round(2)

    return jsonify(analysis.to_dict(orient="records"))


@app.route("/api/campaign-metrics", methods=["GET"])
def campaign_metrics():
    data_path = BASE_DIR / "data" / "sem_campaign_data.csv"

    if not data_path.exists():
        return jsonify({"error": "Dataset not found"}), 404

    df = pd.read_csv(data_path)

    analysis = (
        df.groupby("campaign_type")
        .agg(
            total_clicks=("clicks", "sum"),
            total_impressions=("impressions", "sum"),
            total_conversions=("conversions", "sum")
        )
        .reset_index()
    )

    analysis["ctr"] = (
        analysis["total_clicks"] /
        analysis["total_impressions"] * 100
    ).round(2)

    analysis["conversion_rate"] = (
        analysis["total_conversions"] /
        analysis["total_clicks"] * 100
    ).round(2)

    return jsonify(
        analysis[
            ["campaign_type", "ctr", "conversion_rate"]
        ].to_dict(orient="records")
    )

@app.route("/api/model-evaluation", methods=["GET"])
def model_evaluation():
    data_path = BASE_DIR / "data"

    X_test = pd.read_csv(data_path / "X_test.csv")
    y_test = pd.read_csv(data_path / "y_test.csv")

    model = joblib.load(BASE_DIR / "sem_model.pkl")
    predictions = model.predict(X_test)

    y_pred = pd.DataFrame(
        predictions,
        columns=["clicks", "conversions"]
    )

    evaluation = {}

    for target in ["clicks", "conversions"]:
        actual = y_test[target]
        predicted = y_pred[target]

        mse = mean_squared_error(actual, predicted)

        evaluation[target] = {
            "mae": round(mean_absolute_error(actual, predicted), 2),
            "mse": round(mse, 2),
            "rmse": round(mse ** 0.5, 2),
            "r2": round(r2_score(actual, predicted), 2)
        }

    return jsonify(evaluation)

if __name__ == "__main__":
    app.run(debug=True, port=5000)
