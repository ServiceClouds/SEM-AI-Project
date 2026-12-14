
import pandas as pd
import numpy as np
import random
import os

# Set random seed
np.random.seed(42)
random.seed(42)

# 24 advertising keywords
keywords = [
    "buy running shoes online",
    "cheap running shoes",
    "best running shoes",
    "running shoes for men",
    "running shoes for women",
    "Nike running shoes",
    "Adidas running shoes",
    "lightweight running shoes",
    "comfortable running shoes",
    "running shoes sale",
    "best shoes for jogging",
    "professional running shoes",
    "running shoe size guide",
    "how to choose running shoes",
    "what is pronation",
    "running shoes review",
    "durable running shoes",
    "affordable running shoes",
    "buy sports shoes",
    "running shoes discount",
    "trail running shoes",
    "marathon running shoes",
    "running shoes price",
    "top running shoe brands"
]

campaign_types = [
    "Brand",
    "Generic",
    "Competitor",
    "Retargeting"
]

# Generate 500 advertising records
data = []

for i in range(500):

    keyword = random.choice(keywords)
    campaign = random.choice(campaign_types)

    budget = round(random.uniform(50, 800), 2)
    cpc = round(random.uniform(0.5, 3.0), 2)
    impressions = random.randint(3000, 20000)

    previous_ctr = round(random.uniform(0.01, 0.12), 4)

    # Generate actual CTR
    actual_ctr = np.random.normal(previous_ctr, 0.01)
    actual_ctr = np.clip(actual_ctr, 0.005, 0.20)

    possible_clicks = int(impressions * actual_ctr)
    budget_limit = int(budget / cpc)

    clicks = min(possible_clicks, budget_limit)

    # Generate conversion rate
    if any(word in keyword for word in ["buy", "cheap", "sale", "discount", "price"]):
        conversion_rate = random.uniform(0.08, 0.18)

    elif any(word in keyword for word in ["best", "review", "top"]):
        conversion_rate = random.uniform(0.04, 0.12)

    else:
        conversion_rate = random.uniform(0.01, 0.07)

    conversions = np.random.binomial(clicks, conversion_rate)

    data.append({
        "keyword": keyword,
        "campaign_type": campaign,
        "budget": budget,
        "cpc": cpc,
        "impressions": impressions,
        "previous_ctr": previous_ctr,
        "clicks": clicks,
        "conversions": conversions
    })

# Convert records into a DataFrame
df = pd.DataFrame(data)

# Save CSV inside data folder
os.makedirs("data", exist_ok=True)

df.to_csv("data/sem_campaign_data.csv", index=False)

print("Dataset created successfully!")
print("Total records:", len(df))

print("\nFirst five records:")
print(df.head())

print("\nDataset information:")
print(df.info())
