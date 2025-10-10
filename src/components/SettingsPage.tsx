import { useState, useEffect } from 'react';
import { ArrowLeft, User, CreditCard, Lock, LogOut, CheckCircle, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function SettingsPage() {
  const [user, setUser] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'profile' | 'subscription'>('profile');
  const [formData, setFormData] = useState({
    email: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [updateMessage, setUpdateMessage] = useState('');
  const [daysRemaining, setDaysRemaining] = useState<number | null>(null);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = '/signin';
        return;
      }

      setUser(user);
      setFormData({ ...formData, email: user.email || '' });

      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (profile) {
        setUserData(profile);

        const now = new Date();
        const trialEnd = new Date(profile.trial_end);
        const timeDiff = trialEnd.getTime() - now.getTime();
        const days = Math.ceil(timeDiff / (1000 * 3600 * 24));
        setDaysRemaining(days);
      }
    } catch (error) {
      console.error('Error fetching user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdateMessage('');

    if (formData.newPassword !== formData.confirmPassword) {
      setUpdateMessage('Passwords do not match');
      return;
    }

    if (formData.newPassword.length < 6) {
      setUpdateMessage('Password must be at least 6 characters');
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: formData.newPassword
      });

      if (error) throw error;

      setUpdateMessage('Password updated successfully!');
      setFormData({ ...formData, newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      setUpdateMessage(error.message || 'Failed to update password');
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => window.location.href = '/dashboard'}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-slate-600 to-slate-700 p-2 rounded-lg">
                <User className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900">Settings</span>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg font-semibold transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="flex border-b border-slate-200">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                activeTab === 'profile'
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <User className="w-5 h-5" />
                <span>Profile</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('subscription')}
              className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                activeTab === 'subscription'
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <CreditCard className="w-5 h-5" />
                <span>Subscription</span>
              </div>
            </button>
          </div>

          {activeTab === 'profile' && (
            <div className="p-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Profile Information</h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    disabled
                    className="w-full p-3 border border-slate-300 rounded-lg bg-slate-50 text-slate-600"
                  />
                  <p className="text-xs text-slate-500 mt-1">Email cannot be changed</p>
                </div>

                <div className="border-t border-slate-200 pt-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center space-x-2">
                    <Lock className="w-5 h-5" />
                    <span>Change Password</span>
                  </h3>

                  <form onSubmit={handlePasswordReset} className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">New Password</label>
                      <input
                        type="password"
                        value={formData.newPassword}
                        onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                        className="w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter new password"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Confirm Password</label>
                      <input
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        className="w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Confirm new password"
                      />
                    </div>

                    {updateMessage && (
                      <div className={`p-3 rounded-lg ${
                        updateMessage.includes('success')
                          ? 'bg-green-50 text-green-900'
                          : 'bg-red-50 text-red-900'
                      }`}>
                        {updateMessage}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Update Password
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'subscription' && (
            <div className="p-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Subscription Details</h2>

              <div className="space-y-6">
                {userData?.is_paid ? (
                  <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6">
                    <div className="flex items-center space-x-3 mb-4">
                      <CheckCircle className="w-8 h-8 text-green-600" />
                      <div>
                        <h3 className="text-xl font-bold text-green-900">Premium Account</h3>
                        <p className="text-sm text-green-700">Your subscription is active</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                      <div className="bg-white rounded-lg p-4">
                        <p className="text-sm text-slate-600 mb-1">Plan</p>
                        <p className="text-lg font-bold text-slate-900">Premium Monthly</p>
                      </div>
                      <div className="bg-white rounded-lg p-4">
                        <p className="text-sm text-slate-600 mb-1">Price</p>
                        <p className="text-lg font-bold text-slate-900">₹999/month</p>
                      </div>
                      <div className="bg-white rounded-lg p-4">
                        <p className="text-sm text-slate-600 mb-1">Status</p>
                        <p className="text-lg font-bold text-green-600">Active</p>
                      </div>
                      <div className="bg-white rounded-lg p-4">
                        <p className="text-sm text-slate-600 mb-1">Next Billing</p>
                        <p className="text-lg font-bold text-slate-900">
                          {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-6">
                    <div className="flex items-center space-x-3 mb-4">
                      <Clock className="w-8 h-8 text-amber-600" />
                      <div>
                        <h3 className="text-xl font-bold text-amber-900">Trial Period</h3>
                        <p className="text-sm text-amber-700">
                          {daysRemaining !== null && daysRemaining > 0
                            ? `${daysRemaining} days remaining in your trial`
                            : 'Your trial has ended'}
                        </p>
                      </div>
                    </div>
                    <div className="mt-6">
                      <button
                        onClick={() => window.location.href = '/paywall'}
                        className="w-full py-3 bg-amber-600 text-white rounded-lg font-bold hover:bg-amber-700 transition-colors"
                      >
                        Upgrade to Premium
                      </button>
                    </div>
                  </div>
                )}

                <div className="border-t border-slate-200 pt-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-4">Features Included</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="font-semibold text-slate-900">Unlimited Products</p>
                        <p className="text-sm text-slate-600">Add unlimited inventory items</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="font-semibold text-slate-900">Sales Tracking</p>
                        <p className="text-sm text-slate-600">Track all sales transactions</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="font-semibold text-slate-900">Advanced Reports</p>
                        <p className="text-sm text-slate-600">Detailed analytics & insights</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="font-semibold text-slate-900">Priority Support</p>
                        <p className="text-sm text-slate-600">24/7 customer support</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
