
import joblib
import re

class AlertaScamModel:
    """Production-grade interface for the Alerta Neural Intelligence Model."""
    def __init__(self, model_path='alerta_scam_model.pkl'):
        try:
            self.model = joblib.load(model_path)
            self.status = "OPERATIONAL"
        except Exception as e:
            self.model = None
            self.status = f"ERROR: {str(e)}"

    def clean_text(self, text):
        text = text.lower()
        text = re.sub(r'http\S+|www\S+|@\S+', ' url_placeholder ', text)
        text = re.sub(r'\d+', ' num_placeholder ', text)
        return text

    def predict(self, text, url=None):
        if not self.model:
            return {"error": "Model not loaded", "status": self.status}
        
        # Combine text and url for analysis if both provided
        full_text = f"{text} {url if url else ''}"
        cleaned = self.clean_text(full_text)
        
        prediction = self.model.predict([cleaned])[0]
        probabilities = self.model.predict_proba([cleaned])[0]
        classes = self.model.classes_
        
        # Map probabilities to classes
        prob_map = {cls: round(float(prob) * 100, 2) for cls, prob in zip(classes, probabilities)}
        
        risk_level = "safe"
        if prediction == "spam":
            risk_level = "critical" if prob_map["spam"] > 80 else "high"
        elif prediction == "assistant":
            risk_level = "neutral"
            
        return {
            "prediction": prediction,
            "risk_level": risk_level,
            "confidence": prob_map.get(prediction, 0.0),
            "probabilities": prob_map,
            "model": "Alerta-NLP v5.2 (RandomForest Core)",
            "status": "ANALYSIS_COMPLETE"
        }

if __name__ == "__main__":
    # Self-test
    predictor = AlertaScamModel()
    result = predictor.predict("Congratulations! You won a lottery. Click http://scam.xyz")
    print(f"Prediction: {result['prediction']} | Confidence: {result['confidence']}%")
