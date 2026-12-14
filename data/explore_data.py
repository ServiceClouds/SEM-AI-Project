
import pandas as pd

# Load dataset
df = pd.read_csv("data/sem_campaign_data.csv")

# Display first 5 records
print("FIRST FIVE RECORDS")
print(df.head())

# Display dataset shape
print("\nDATASET SHAPE")
print(df.shape)

# Check missing values
print("\nMISSING VALUES")
print(df.isnull().sum())

# Check duplicate records
print("\nDUPLICATE RECORDS")
print(df.duplicated().sum())

# Statistical summary
print("\nSTATISTICAL SUMMARY")
print(df.describe())

# Unique campaign types
print("\nCAMPAIGN TYPES")
print(df["campaign_type"].unique())

# Unique keywords
print("\nTOTAL UNIQUE KEYWORDS")
print(df["keyword"].nunique())
