# MedhāVatika × Intellia360 – MATH GENIUS LAB

Landing page and Razorpay registration flow for the **5-Day Smart Mathematics Course** (4–8 January 2027) for children aged 8–12 years.

## Project Structure

```
math-genius-lab/
├── index.html
├── style.css
├── script.js
├── assets/
│   ├── medhavatika-logo.png
│   ├── intellia360-logo.png
│   ├── mentor.png
│   └── illustrations/
├── backend/
│   ├── server.js
│   └── package.json
├── .env.example
├── .gitignore
└── README.md
```

## Local Setup

1. **Install backend dependencies:**
   ```bash
   cd math-genius-lab/backend
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` in `math-genius-lab/`:
   ```bash
   cp .env.example .env
   ```
   Add your Razorpay Test Mode keys (`RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`) from the Razorpay Dashboard.

3. **Start the server:**
   ```bash
   npm start
   ```
   Open `http://localhost:5000` in your browser.

## Testing Payments (Razorpay Test Mode)

- Use `rzp_test_...` keys in `.env`.
- Fill out the registration form and click **Proceed to Pay ₹1,500**.
- In the Razorpay Checkout modal, use Razorpay's test card/UPI details to simulate success or failure.
- The backend verifies the HMAC-SHA256 signature before confirming registration.

## Switching to Live Mode

1. Generate Live API keys in your Razorpay Dashboard.
2. Replace `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `.env` with your `rzp_live_...` keys.
3. Restart the Node.js server.
