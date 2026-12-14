
import pandas as pd

# Load dataset
df = pd.read_csv("data/sem_campaign_data.csv")


# Identify keyword search intent
def get_intent(keyword):
    keyword = keyword.lower()

    if any(word in keyword for word in
           ["buy", "cheap", "sale", "discount", "price", "affordable"]):
        return "transactional"

    elif any(word in keyword for word in
             ["best", "review", "top"]):
        return "commercial"

    else:
        return "informational"


# Create new features
df["search_intent"] = df["keyword"].apply(get_intent)

df["word_count"] = df["keyword"].apply(
    lambda x: len(x.split())
)

df["is_brand"] = df["keyword"].str.lower().apply(
    lambda x: int("nike" in x or "adidas" in x)
)

df["has_price_word"] = df["keyword"].str.lower().apply(
    lambda x: int(any(word in x for word in
    ["cheap", "sale", "discount", "price", "affordable"]))
)

df["budget_per_cpc"] = df["budget"] / df["cpc"]


# Convert text categories into numerical columns
df = pd.get_dummies(
    df,
    columns=["search_intent", "campaign_type"],
    dtype=int
)


# Select input features
feature_columns = [
    "budget",
    "cpc",
    "impressions",
    "previous_ctr",
    "word_count",
    "is_brand",
    "has_price_word",
    "budget_per_cpc",
    "search_intent_transactional",
    "search_intent_commercial",
    "search_intent_informational",
    "campaign_type_Brand",
    "campaign_type_Generic",
    "campaign_type_Competitor",
    "campaign_type_Retargeting"
]

X = df[feature_columns]

# Select target values
y = df[["clicks", "conversions"]]


# Save processed data
X.to_csv("data/features.csv", index=False)
y.to_csv("data/targets.csv", index=False)

print("Feature engineering completed!")
print("Input features shape:", X.shape)
print("Target values shape:", y.shape)

print("\nProcessed Features:")
print(X.head())
