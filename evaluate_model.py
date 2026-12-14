
import pandas as pd
import joblib

from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)

# Load testing data
X_test = pd.read_csv("data/X_test.csv")
y_test = pd.read_csv("data/y_test.csv")

# Load trained model
model = joblib.load("sem_model.pkl")

# Make predictions
predictions = model.predict(X_test)

# Convert predictions into DataFrame
y_pred = pd.DataFrame(
    predictions,
    columns=["clicks", "conversions"]
)

# Evaluate each target separately
for target in ["clicks", "conversions"]:

    actual = y_test[target]
    predicted = y_pred[target]

    mae = mean_absolute_error(actual, predicted)
    mse = mean_squared_error(actual, predicted)
    rmse = mse ** 0.5
    r2 = r2_score(actual, predicted)

    print("\nTarget:", target.upper())
    print("MAE:", round(mae, 2))
    print("MSE:", round(mse, 2))
    print("RMSE:", round(rmse, 2))
    print("R2 Score:", round(r2, 2))

# Save actual and predicted results
results = pd.DataFrame({
    "Actual Clicks": y_test["clicks"],
    "Predicted Clicks": y_pred["clicks"],
    "Actual Conversions": y_test["conversions"],
    "Predicted Conversions": y_pred["conversions"]
})

results.to_csv("data/prediction_results.csv", index=False)

print("\nModel evaluation completed!")
