import { useState, useEffect } from 'react';
import { Package, CreditCard, Check, AlertCircle, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Paywall() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'razorpay'>('upi');

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = '/signin';
        return;
      }

      setUser(user);

      const { data: profile, error } = await supabase
        .from('users')
        .select('is_paid')
        .eq('id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (profile?.is_paid) {
        window.location.href = '/dashboard';
      }
    } catch (error) {
      console.error('Error fetching user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = async () => {
    if (!user) return;

    setProcessingPayment(true);

    try {
      const { error } = await supabase
        .from('users')
        .update({ is_paid: true })
        .eq('id', user.id);

      if (error) throw error;

      window.location.href = '/dashboard';
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert('Payment processed but failed to update account. Please contact support.');
    } finally {
      setProcessingPayment(false);
    }
  };

  const handleUPIPayment = () => {
    alert('UPI Payment: Please scan the QR code with your UPI app and complete the payment. After successful payment, click "I have completed the payment" button.');
  };

  const handleRazorpayPayment = () => {
    alert('Razorpay integration would be initialized here. For demo purposes, you can click "I have completed the payment" to simulate successful payment.');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <nav className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-2 rounded-lg">
              <Package className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
              CuraStock
            </span>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-8">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h2 className="text-xl font-bold text-red-900 mb-2">Your trial has ended</h2>
              <p className="text-red-800">
                Subscribe to continue using CuraStock and access all your inventory data.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Premium Plan</h3>
              <div className="flex items-baseline justify-center space-x-2">
                <span className="text-5xl font-bold text-blue-600">₹999</span>
                <span className="text-slate-600">/month</span>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              <div className="flex items-start space-x-3">
                <div className="bg-green-100 rounded-full p-1 mt-0.5">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Unlimited Inventory Items</p>
                  <p className="text-sm text-slate-600">Add and manage unlimited products</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-green-100 rounded-full p-1 mt-0.5">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Sales Tracking</p>
                  <p className="text-sm text-slate-600">Track all sales and transactions</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-green-100 rounded-full p-1 mt-0.5">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Advanced Reports</p>
                  <p className="text-sm text-slate-600">Generate detailed analytics and insights</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-green-100 rounded-full p-1 mt-0.5">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Low Stock Alerts</p>
                  <p className="text-sm text-slate-600">Get notified when items run low</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-green-100 rounded-full p-1 mt-0.5">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Priority Support</p>
                  <p className="text-sm text-slate-600">24/7 dedicated customer support</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-green-100 rounded-full p-1 mt-0.5">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Data Backup</p>
                  <p className="text-sm text-slate-600">Automatic daily backups of all data</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
            <h3 className="text-2xl font-bold text-slate-900 mb-6">Choose Payment Method</h3>

            <div className="space-y-4 mb-6">
              <button
                onClick={() => setPaymentMethod('upi')}
                className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                  paymentMethod === 'upi'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <CreditCard className="w-5 h-5 text-slate-600" />
                    <div>
                      <p className="font-semibold text-slate-900">UPI Payment</p>
                      <p className="text-xs text-slate-600">Pay using UPI apps</p>
                    </div>
                  </div>
                  {paymentMethod === 'upi' && (
                    <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
              </button>

              <button
                onClick={() => setPaymentMethod('razorpay')}
                className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                  paymentMethod === 'razorpay'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <CreditCard className="w-5 h-5 text-slate-600" />
                    <div>
                      <p className="font-semibold text-slate-900">Razorpay</p>
                      <p className="text-xs text-slate-600">Card, Net Banking, Wallets</p>
                    </div>
                  </div>
                  {paymentMethod === 'razorpay' && (
                    <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
              </button>
            </div>

            {paymentMethod === 'upi' && (
              <div className="mb-6 p-6 bg-slate-50 rounded-lg border border-slate-200">
                <div className="text-center">
                  <div className="w-48 h-48 bg-white rounded-lg mx-auto mb-4 flex items-center justify-center border-2 border-slate-200">
                    <div className="text-center">
                      <Package className="w-16 h-16 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs text-slate-500">QR Code Placeholder</p>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 mb-1">Scan to Pay ₹999</p>
                  <p className="text-xs text-slate-600">Use any UPI app to scan and pay</p>
                </div>
              </div>
            )}

            <button
              onClick={paymentMethod === 'upi' ? handleUPIPayment : handleRazorpayPayment}
              disabled={processingPayment}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none mb-4"
            >
              {processingPayment ? 'Processing...' : `Pay ₹999 with ${paymentMethod === 'upi' ? 'UPI' : 'Razorpay'}`}
            </button>

            <button
              onClick={handlePaymentSuccess}
              disabled={processingPayment}
              className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              I have completed the payment
            </button>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-xs text-blue-900">
                <strong>Note:</strong> This is a demo. Click "I have completed the payment" after attempting payment to activate your subscription.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={() => window.location.href = '/'}
            className="inline-flex items-center space-x-2 text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
        </div>
      </div>
    </div>
  );
}
