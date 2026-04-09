
import pandas as pd
import joblib
import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import Pipeline

# ==============================================================================
# ALERTA DATASET (Extracted from User Request)
# ==============================================================================
data_raw = [
    # --- SAFE MESSAGES ---
    ("Your OTP for login is 482193. Do not share with anyone.", "safe"),
    ("Meeting scheduled at 3 PM today.", "safe"),
    ("Your Amazon order has been shipped.", "safe"),
    ("Happy Birthday! Have a great day.", "safe"),
    ("Your electricity bill has been paid successfully.", "safe"),
    ("Reminder: Doctor appointment tomorrow at 10 AM.", "safe"),
    ("Your package will be delivered today.", "safe"),
    ("Thank you for your payment of ₹500.", "safe"),
    ("Your train ticket is confirmed.", "safe"),
    ("Your password was changed successfully.", "safe"),

    # --- SPAM / SCAM MESSAGES ---
    ("Congratulations! You have won ₹10,00,000. Click here to claim.", "spam"),
    ("Your bank account will be blocked. Verify now: http://fakebank.xyz", "spam"),
    ("Urgent: Update your KYC immediately to avoid suspension.", "spam"),
    ("You have received a lottery prize. Share your details now.", "spam"),
    ("Click this link to get free recharge instantly.", "spam"),
    ("Dear user, your ATM card is blocked. Call now 9876543210.", "spam"),
    ("Win iPhone 15 for free! Limited offer: http://winiphone.fake", "spam"),
    ("Your Paytm account is locked. Login here to unlock.", "spam"),
    ("Get instant loan approval. No documents required.", "spam"),
    ("Claim your cashback reward now before expiry.", "spam"),

    # --- PHISHING URLs ---
    ("http://secure-bank-login.xyz", "spam"),
    ("http://verify-kyc-now.co.in", "spam"),
    ("http://free-gift-card.net", "spam"),
    ("http://update-your-bank.info", "spam"),
    ("http://login-facebook-security.xyz", "spam"),
    ("http://paypal-verification-alert.com", "spam"),
    ("http://amazon-offer-free.in", "spam"),
    ("http://win-money-fast.click", "spam"),
    ("http://credit-card-update.co", "spam"),
    ("http://netbanking-alert.xyz", "spam"),

    # --- SAFE URLS ---
    ("https://www.google.com", "safe"),
    ("https://www.amazon.in", "safe"),
    ("https://www.microsoft.com", "safe"),
    ("https://www.github.com", "safe"),
    ("https://www.wikipedia.org", "safe"),
    ("https://www.stackoverflow.com", "safe"),
    ("https://www.apple.com", "safe"),
    ("https://www.flipkart.com", "safe"),
    ("https://www.netflix.com", "safe"),
    ("https://www.linkedin.com", "safe"),

    # ================= REAL-LIFE STYLE EXAMPLES =================
    ("Your SBI account will be blocked. Update KYC immediately at http://sbi-verify.xyz", "spam"),
    ("I received a call asking for OTP to complete KYC. Is this safe?", "assistant"),
    ("Click this link to track your courier: http://track-india-post.xyz", "spam"),
    ("You have won a lottery of ₹25 lakhs. Send your bank details now.", "spam"),
    ("Is this message real: 'Your Paytm wallet is suspended, login here'?", "assistant"),
    ("My friend sent me a link asking to invest in crypto. Is it a scam?", "assistant"),
    ("Your electricity bill is pending. Pay now to avoid disconnection.", "spam"),
    ("Dear user, your ATM card is blocked. Call customer care now 9876543210.", "spam"),
    ("I shared my OTP with someone. What should I do?", "assistant"),
    ("Get job offer in Dubai. Pay ₹2000 registration fee now.", "spam"),
    ("http://free-recharge-offer.in claim free mobile recharge now", "spam"),
    ("Your UPI payment failed. Click here to retry: http://upi-fix.xyz", "spam"),
    ("I clicked a suspicious link. Is my phone hacked?", "assistant"),
    ("Update your PAN card details immediately to avoid penalty.", "spam"),
    ("You are selected for part-time job. Earn ₹5000 daily.", "spam"),
    ("My bank asked me to verify account through WhatsApp. Is it real?", "assistant"),
    ("http://secure-netbanking-login.xyz verify your account now", "spam"),
    ("I got message about winning iPhone. Should I trust it?", "assistant"),
    ("Your FASTag KYC expired. Update now using this link.", "spam"),
    ("Someone is asking for my bank details. What should I do?", "assistant"),

    # ================= GENERATED DATA =================
    ("Win ₹10,000 instantly! Click now http://win-money.xyz", "spam"),
    ("Urgent: Verify your bank account immediately.", "spam"),
    ("Free gift card available now, claim fast.", "spam"),
    ("Your account is at risk, login now.", "spam"),
    ("Limited offer! Get free iPhone today.", "spam"),
    ("Call now to unblock your ATM card.", "spam"),
    ("Your KYC is pending, update immediately.", "spam"),
    ("Get loan instantly without documents.", "spam"),
    ("Click here to secure your account.", "spam"),
    ("You have cashback waiting, claim now.", "spam"),

    # --- SAFE TEXT ---
    ("Your OTP is 563829. Do not share.", "safe"),
    ("Meeting scheduled tomorrow.", "safe"),
    ("Payment of ₹500 received.", "safe"),
    ("Your order is delivered.", "safe"),
    ("Your password was updated successfully.", "safe"),
    ("Doctor appointment confirmed.", "safe"),
    ("Train ticket booked successfully.", "safe"),
    ("Electricity bill paid.", "safe"),
    ("Welcome to our service.", "safe"),
    ("Thank you for your purchase.", "safe"),

    # --- SPAM URL ---
    ("http://bank-login-alert.xyz", "spam"),
    ("http://verify-now-kyc.co", "spam"),
    ("http://free-money-win.click", "spam"),
    ("http://secure-paytm-login.xyz", "spam"),
    ("http://fast-loan-approval.net", "spam"),
    ("http://gift-card-free.in", "spam"),
    ("http://update-account-secure.xyz", "spam"),
    ("http://upi-verification-alert.xyz", "spam"),
    ("http://claim-reward-now.click", "spam"),
    ("http://atm-blocked-alert.xyz", "spam"),

    # --- SAFE URL ---
    ("https://www.google.com", "safe"),
    ("https://www.amazon.in", "safe"),
    ("https://www.microsoft.com", "safe"),
    ("https://www.github.com", "safe"),
    ("https://www.wikipedia.org", "safe"),

    # --- AI ASSISTANT QUERIES ---
    ("I got a message asking for OTP, should I share?", "assistant"),
    ("Someone is offering me job but asking money, is it safe?", "assistant"),
    ("I clicked a suspicious link, what should I do?", "assistant"),
    ("Is it safe to share bank details online?", "assistant"),
    ("How to know if a message is fake?", "assistant"),
]

# Create DataFrame
df = pd.DataFrame(data_raw, columns=['content', 'label'])

# Preprocessing
def clean_text(text):
    text = text.lower()
    text = re.sub(r'http\S+|www\S+|@\S+', ' url_placeholder ', text)
    text = re.sub(r'\d+', ' num_placeholder ', text)
    return text

df['content'] = df['content'].apply(clean_text)

# Define Pipeline
model_pipeline = Pipeline([
    ('tfidf', TfidfVectorizer(ngram_range=(1, 2), max_features=5000)),
    ('classifier', RandomForestClassifier(n_estimators=100, random_state=42))
])

# Training
print("🚀 Training Alerta Neural Intelligence Model...")
model_pipeline.fit(df['content'], df['label'])

# Save Model
joblib.dump(model_pipeline, 'alerta_scam_model.pkl')
print("✅ Model trained and saved as 'alerta_scam_model.pkl'")

# ==============================================================================
# PREDICTION TEST
# ==============================================================================
def test_predict(text):
    text_cleaned = clean_text(text)
    prediction = model_pipeline.predict([text_cleaned])[0]
    prob = model_pipeline.predict_proba([text_cleaned]).max()
    return prediction, prob

test_str = "URGENT: Your account is blocked. Verify at http://scam.info"
p, score = test_predict(test_str)
print(f"Test Prediction: {p} (Confidence: {score:.2%})")
