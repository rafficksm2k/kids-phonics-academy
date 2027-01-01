import { useEffect, useRef, useState } from 'react';
import { api, apiBase } from '../api/client';
import { BUNDLE_LEVELS } from '../config/levels';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CheckoutModal({ product, onClose }) {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const paymentLock = useRef(false);

  useEffect(() => {
    let cancelled = false;
    async function warm() {
      for (let attempt = 1; attempt <= 4 && !cancelled; attempt += 1) {
        try {
          const response = await fetch(`${apiBase()}/health`);
          if (response.ok) return;
        } catch {
          /* first proxy connections often reset on Windows; retry silently */
        }
        await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
      }
    }
    warm();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!product) return null;

  function validate() {
    if (!customerName.trim() || !customerEmail.trim()) {
      setError('Name and email are required.');
      return false;
    }
    if (!EMAIL_REGEX.test(customerEmail)) {
      setError('Please enter a valid email.');
      return false;
    }
    setError('');
    return true;
  }

  async function payStripe() {
    if (!validate()) return;
    setBusy(true);
    try {
      const { checkoutUrl } = await api.createStripeCheckout({
        productId: product._id,
        customerName,
        customerEmail
      });
      window.location.href = checkoutUrl;
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  async function payRazorpay() {
    if (!validate()) return;
    setBusy(true);
    try {
      const order = await api.createRazorpayOrder({
        productId: product._id,
        customerName,
        customerEmail
      });

      const checkoutKey = order.keyId;
      if (!checkoutKey) {
        setError('Razorpay key is missing from the server response.');
        setBusy(false);
        return;
      }

      const envKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
      if (envKey && envKey !== checkoutKey && envKey !== 'rzp_test_xxx') {
        console.warn('VITE_RAZORPAY_KEY_ID does not match the server key. Using the server keyId.');
      }

      const options = {
        key: checkoutKey,
        amount: order.amount,
        currency: order.currency,
        name: "Preethi's Playful Minds",
        description: order.productTitle,
        order_id: order.razorpayOrderId,
        prefill: { name: customerName, email: customerEmail },
        handler: async (response) => {
          paymentLock.current = true;
          setVerifying(true);
          setBusy(true);
          try {
            const result = await api.verifyRazorpay({
              orderId: order.orderId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature
            });
            window.location.assign(
              `/payment/success?token=${encodeURIComponent(result.token)}&orderId=${encodeURIComponent(result.orderId)}`
            );
          } catch (err) {
            const params = new URLSearchParams({
              reason: 'verify',
              description: err.message || 'Verification failed'
            });
            window.location.assign(`/payment/failed?${params.toString()}`);
          }
        },
        modal: {
          ondismiss() {
            if (!paymentLock.current) {
              setBusy(false);
              setVerifying(false);
            }
          }
        }
      };

      const checkout = new window.Razorpay(options);
      checkout.on('payment.failed', (response) => {
        const error = response?.error || {};
        console.error('[Razorpay payment.failed]', error);
        const params = new URLSearchParams({
          reason: 'razorpay',
          code: error.code || '',
          description: error.description || 'Razorpay checkout failed',
          source: error.source || '',
          step: error.step || '',
          httpStatus: String(error.status || '')
        });
        window.location.assign(`/payment/failed?${params.toString()}`);
      });
      checkout.open();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const locked = busy || verifying;

  return (
    <div className={`fixed inset-0 grid place-items-center p-4 ${verifying ? 'z-[300] bg-slate-900/70' : 'z-[200] bg-slate-900/50'}`}>
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        {verifying ? (
          <div className="py-6 text-center">
            <h3 className="font-display text-2xl text-sky-800">Please wait</h3>
            <p className="mt-3 font-semibold text-slate-600">
              Your PDF download is in process. Do not go back or click other links until the
              download page is ready.
            </p>
          </div>
        ) : (
          <>
            <h3 className="font-display text-2xl text-sky-800">Buy {product.title}</h3>
            <p className="mt-1 text-sm text-slate-600">
              {BUNDLE_LEVELS[product.subCategory]
                ? `Offer pack: pay once and download ${BUNDLE_LEVELS[product.subCategory].length} PDFs after payment.`
                : 'No account needed. Pay in INR with Razorpay.'}
            </p>
            <label className="mt-4 block text-sm font-bold">
              Name
              <input
                className="mt-1 w-full rounded-2xl border-2 border-sky-100 px-3 py-2"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                disabled={locked}
              />
            </label>
            <label className="mt-3 block text-sm font-bold">
              Email
              <input
                type="email"
                className="mt-1 w-full rounded-2xl border-2 border-sky-100 px-3 py-2"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                disabled={locked}
              />
            </label>
            {error ? <p className="mt-3 text-sm font-bold text-red-600">{error}</p> : null}
            <div className="mt-5 grid gap-2">
              {/* <button
            type="button"
            disabled={busy}
            onClick={payStripe}
            className="rounded-2xl bg-sky py-3 font-extrabold text-white"
          >
            Pay €{Number(product.priceEUR).toFixed(2)} with Stripe
          </button> */}
              <button
                type="button"
                disabled={locked}
                onClick={payRazorpay}
                className="rounded-2xl bg-leaf py-3 font-extrabold text-white disabled:opacity-60"
              >
                {busy ? 'Opening Razorpay…' : `Pay ₹${Number(product.priceINR).toFixed(0)} with Razorpay`}
              </button>
              <button
                type="button"
                disabled={locked}
                onClick={onClose}
                className="rounded-2xl bg-slate-100 py-3 font-bold disabled:opacity-60"
              >
                Cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
