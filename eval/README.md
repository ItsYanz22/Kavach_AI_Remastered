# Kavach AI Remastered — Evaluation Dataset & Methodology

## 1. Synthetic Data Disclosure
All messages in `eval/dataset.json` are **100% synthetic and were authored specifically for this project**. 
No real personal data, actual scam logs, or registered corporate trademarks are contained in this dataset.
All banking, utility, payment, logistics, and telecom entities strictly use the verified fictional brands registry (`src/data/fictionalBrands.ts`):
- `Valtoria Union Bank`
- `Solvendra Reserve Bank`
- `ElectroVardhan Power Board`
- `ZentraRupee`
- `VyomCash`
- `AeroNox Express`
- `EchoGrid Telecom`
- `KavachCart`

## 2. Dataset Composition
The evaluation set contains **30 labelled test vectors** designed to benchmark the hybrid classification engine:
- **15 Coercive Threat Vectors (`scam` / `critical` | `high`):** Covering Bank KYC phishing, Electricity shutoff extortion, Digital Arrest, UPI collect reversal traps, Task Ponzi schemes, Advance-fee lottery scams, SIM block threats, and Devanagari Hindi threat variants.
- **5 Borderline / Suspicious Vectors (`suspicious` / `medium` | `low`):** Generic security alerts, shortlink promotions, unverified peer inquiries.
- **10 Benign / Safe Vectors (`safe` / `low`):** Legitimate salary credits, authentic transactional OTPs, appointment reminders, food delivery updates, and personal conversations in English and Hindi.

## 3. Metrics Definition
The evaluation runner computes:
1. **Per-Path Classification Accuracy:** Percentage of vectors where `predictedRisk === groundTruth` (or safe vs malicious concordance).
2. **Confusion Matrix:**
   - **True Positives (TP):** Malicious vectors correctly identified as `critical` or `high` risk.
   - **False Positives (FP):** Benign vectors incorrectly flagged as malicious scams.
   - **True Negatives (TN):** Benign vectors correctly identified as `low` or `safe`.
   - **False Negatives (FN):** Malicious vectors incorrectly classified as safe.
3. **Precision & Recall & F1-Score:** Standard harmonic mean of precision and recall.
4. **Latency Metrics:** Median ($P_{50}$) and 95th percentile ($P_{95}$) execution time per inference.
5. **JSON Validity Rate:** Percentage of model outputs that successfully parse into the target schema without fallback intervention.

## 4. Execution
The evaluation can be executed:
- **In-Browser:** Via the interactive dev route `/eval` in Chrome (runs `ONLY_ON_DEVICE` via Chrome Gemini Nano and `ONLY_IN_CLOUD` via Firebase AI Logic).
- **Headless Node Runner:** Via `npm run eval` in the `frontend/` directory.
- Results are recorded in `eval/results.json`.
