
import pandas as pd
import joblib

from sklearn.ensemble import RandomForestRegressor
from sklearn.multioutput import MultiOutputRegressor

# Load training data
X_train = pd.read_csv("data/X_train.csv")
y_train = pd.read_csv("data/y_train.csv")

# Create Random Forest model
random_forest = RandomForestRegressor(
    n_estimators=200,
    max_features=0.5,
    min_samples_leaf=1,
    random_state=42
)

# Train model for both targets
model = MultiOutputRegressor(random_forest)

model.fit(X_train, y_train)

# Save trained model
joblib.dump(model, "sem_model.pkl")

print("Random Forest model trained successfully!")
print("Number of training records:", len(X_train))
print("Model saved as sem_model.pkl")
