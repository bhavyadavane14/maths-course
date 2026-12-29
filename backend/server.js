const path = require('path');
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const Razorpay = require('razorpay');

// Load environment variables from project root .env
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const COURSE_FEE_PAISE = 1500 * 100; // ₹1,500 INR

app.use(cors());
app.use(express.json());

// Serve static frontend files from project root
app.use(express.static(path.resolve(__dirname, '..')));

// In-memory store for registrations (replace with a database in production)
const registrations = new Map();

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error('Razorpay API keys are not configured in .env');
  }

  return {
    client: new Razorpay({ key_id: keyId, key_secret: keySecret }),
    keyId,
    keySecret,
  };
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'math-genius-lab-backend' });
});

// Create Razorpay Order
app.post('/api/create-order', async (req, res) => {
  try {
    const { parentName, childName, parentEmail, mobileNumber, childAge, childGrade } = req.body;

    if (!parentName || !childName || !parentEmail || !mobileNumber || !childAge || !childGrade) {
      return res.status(400).json({ success: false, message: 'All registration fields are required.' });
    }

    if (!/^[6-9]\d{9}$/.test(String(mobileNumber).trim())) {
      return res.status(400).json({ success: false, message: 'Invalid Indian mobile number.' });
    }

    const { client, keyId } = getRazorpayClient();
    const registrationId = `REG_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

    const order = await client.orders.create({
      amount: COURSE_FEE_PAISE,
      currency: 'INR',
      receipt: registrationId,
      notes: {
        parentName,
        childName,
        parentEmail,
        mobileNumber,
        childAge: String(childAge),
        childGrade,
      },
    });

    registrations.set(registrationId, {
      registrationId,
      orderId: order.id,
      parentName,
      childName,
      parentEmail,
      mobileNumber,
      childAge,
      childGrade,
      status: 'pending',
      createdAt: new Date().toISOString(),
    });

    return res.json({
      success: true,
      keyId,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      registrationId,
    });
  } catch (err) {
    console.error('Create order error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to initiate payment. Please check server configuration or try again.',
    });
  }
});

// Verify Razorpay Payment Signature
app.post('/api/verify-payment', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, registrationId } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Missing payment verification parameters.' });
    }

    const { keySecret } = getRazorpayClient();

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      if (registrationId && registrations.has(registrationId)) {
        registrations.get(registrationId).status = 'failed';
      }
      return res.status(400).json({ success: false, message: 'Invalid payment signature.' });
    }

    if (registrationId && registrations.has(registrationId)) {
      const record = registrations.get(registrationId);
      record.status = 'paid';
      record.paymentId = razorpay_payment_id;
      record.verifiedAt = new Date().toISOString();
    }

    return res.json({
      success: true,
      message: 'Payment verified and registration confirmed.',
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
    });
  } catch (err) {
    console.error('Verify payment error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Server error during payment verification.',
    });
  }
});

app.listen(PORT, () => {
  console.log(`Math Genius Lab server running at http://localhost:${PORT}`);
});
