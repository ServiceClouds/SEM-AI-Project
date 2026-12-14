
import pandas as pd
import joblib

# Load trained model
model = joblib.load("sem_model.pkl")


def predict_campaign(keyword, campaign_type, budget,
                     cpc, impressions, previous_ctr):

    keyword = keyword.lower()

    # Identify search intent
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

    is_brand = int("nike" in keyword or "adidas" in keyword)

    has_price_word = int(any(word in keyword for word in
                             ["cheap", "sale", "discount",
                              "price", "affordable"]))

    budget_per_cpc = budget / cpc

    # Create input with all 15 features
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

    return clicks, conversions


# Example campaign input
clicks, conversions = predict_campaign(
    keyword="Digital Marketing",
    campaign_type="Generic",
    budget=500,
    cpc=10,
    impressions=5000,
    previous_ctr=0.05
)

print("Campaign Prediction")
print("Expected Clicks:", clicks)
print("Expected Conversions:", conversions)
