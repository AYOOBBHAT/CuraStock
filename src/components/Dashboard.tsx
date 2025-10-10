import { useState, useEffect } from 'react';
import { Package, ShoppingCart, TrendingUp, BarChart3, Clock, LogOut, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [daysRemaining, setDaysRemaining] = useState<number | null>(null);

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
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (profile) {
        setUserData(profile);

        const now = new Date();
        const trialEnd = new Date(profile.trial_end);
        const timeDiff = trialEnd.getTime() - now.getTime();
        const days = Math.ceil(timeDiff / (1000 * 3600 * 24));

        setDaysRemaining(days);

        if (!profile.is_paid && days <= 0) {
          window.location.href = '/paywall';
        }
      }
    } catch (error) {
      console.error('Error fetching user:', error);
    } finally {
      setLoading(false);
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
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-2 rounded-lg">
              <Package className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
              CuraStock
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-slate-600">{user?.email}</span>
            <button
              onClick={() => window.location.href = '/settings'}
              className="flex items-center space-x-2 px-4 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <span>Settings</span>
            </button>
            <button
              onClick={handleSignOut}
              className="flex items-center space-x-2 px-4 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </nav>

      {userData && !userData.is_paid && daysRemaining !== null && daysRemaining > 0 && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Clock className="w-5 h-5 text-amber-600" />
                <div>
                  <p className="text-sm font-semibold text-amber-900">
                    Your free trial ends in {daysRemaining} {daysRemaining === 1 ? 'day' : 'days'}
                  </p>
                  <p className="text-xs text-amber-700">
                    All features are unlocked during your trial period
                  </p>
                </div>
              </div>
              <button
                onClick={() => window.location.href = '/paywall'}
                className="px-4 py-2 bg-amber-600 text-white rounded-lg font-semibold hover:bg-amber-700 transition-colors text-sm"
              >
                Upgrade Now
              </button>
            </div>
          </div>
        </div>
      )}

      {userData?.is_paid && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-200">
          <div className="max-w-7xl mx-auto px-6 py-3">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <p className="text-sm font-medium text-green-900">
                Premium Account - All features unlocked
              </p>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Dashboard</h1>
          <p className="text-slate-600">Welcome back, manage your pharmacy inventory</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-blue-100 p-3 rounded-lg">
                <ShoppingCart className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-2xl font-bold text-slate-900">0</span>
            </div>
            <h3 className="text-sm font-semibold text-slate-600 mb-1">Total Sales</h3>
            <p className="text-xs text-slate-500">This month</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-green-100 p-3 rounded-lg">
                <Package className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-2xl font-bold text-slate-900">0</span>
            </div>
            <h3 className="text-sm font-semibold text-slate-600 mb-1">Inventory Items</h3>
            <p className="text-xs text-slate-500">In stock</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-purple-100 p-3 rounded-lg">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-2xl font-bold text-slate-900">₹0</span>
            </div>
            <h3 className="text-sm font-semibold text-slate-600 mb-1">Revenue</h3>
            <p className="text-xs text-slate-500">This month</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center space-x-3 mb-6">
              <ShoppingCart className="w-5 h-5 text-slate-600" />
              <h2 className="text-lg font-bold text-slate-900">Recent Sales</h2>
            </div>
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No sales recorded yet</p>
                <button
                  onClick={() => window.location.href = '/sales'}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
                >
                  Record Sale
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center space-x-3 mb-6">
              <BarChart3 className="w-5 h-5 text-slate-600" />
              <h2 className="text-lg font-bold text-slate-900">Inventory Overview</h2>
            </div>
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No inventory items yet</p>
                <button
                  onClick={() => window.location.href = '/inventory'}
                  className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors"
                >
                  Add Item
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <TrendingUp className="w-5 h-5 text-slate-600" />
            <h2 className="text-lg font-bold text-slate-900">Reports</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => window.location.href = '/reports'}
              className="p-4 border-2 border-slate-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all text-left"
            >
              <h3 className="font-semibold text-slate-900 mb-1">Sales Report</h3>
              <p className="text-xs text-slate-600">View detailed sales analytics</p>
            </button>
            <button
              onClick={() => window.location.href = '/inventory'}
              className="p-4 border-2 border-slate-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-all text-left"
            >
              <h3 className="font-semibold text-slate-900 mb-1">Inventory Report</h3>
              <p className="text-xs text-slate-600">Check stock levels and alerts</p>
            </button>
            <button
              onClick={() => window.location.href = '/reports'}
              className="p-4 border-2 border-slate-200 rounded-lg hover:border-orange-300 hover:bg-orange-50 transition-all text-left"
            >
              <h3 className="font-semibold text-slate-900 mb-1">Financial Report</h3>
              <p className="text-xs text-slate-600">Revenue and profit analysis</p>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
