import pandas as pd
from sklearn.model_selection import train_test_split

# Load input features and target values
X = pd.read_csv("data/features.csv")
y = pd.read_csv("data/targets.csv")

# Split dataset into training and testing sets
X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.2,
    random_state=42
)

# Display dataset sizes
print("Training Features:", X_train.shape)
print("Testing Features:", X_test.shape)

print("Training Targets:", y_train.shape)
print("Testing Targets:", y_test.shape)

# Save split datasets
X_train.to_csv("data/X_train.csv", index=False)
X_test.to_csv("data/X_test.csv", index=False)

y_train.to_csv("data/y_train.csv", index=False)
y_test.to_csv("data/y_test.csv", index=False)

print("\nDataset splitting completed!")