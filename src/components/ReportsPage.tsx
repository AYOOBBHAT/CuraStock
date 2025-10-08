import { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowLeft, TrendingUp, Package, ShoppingCart, DollarSign, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState('7days');
  const [salesData, setSalesData] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalSales: 0,
    totalRevenue: 0,
    totalProducts: 0,
    averageSale: 0
  });
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReportData();
  }, [dateRange]);

  const fetchReportData = async () => {
    setLoading(true);

    const days = dateRange === '7days' ? 7 : dateRange === '30days' ? 30 : 90;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data: sales } = await supabase
      .from('sales')
      .select('*, products(name)')
      .gte('sale_date', startDate.toISOString())
      .order('sale_date', { ascending: true });

    const { data: products } = await supabase.from('products').select('*');

    if (sales) {
      const dailySales = sales.reduce((acc: any, sale: any) => {
        const date = new Date(sale.sale_date).toLocaleDateString();
        if (!acc[date]) {
          acc[date] = { date, sales: 0, revenue: 0 };
        }
        acc[date].sales += 1;
        acc[date].revenue += parseFloat(sale.total_amount);
        return acc;
      }, {});

      setSalesData(Object.values(dailySales));

      const totalRevenue = sales.reduce((sum, sale) => sum + parseFloat(sale.total_amount), 0);
      const averageSale = sales.length > 0 ? totalRevenue / sales.length : 0;

      setStats({
        totalSales: sales.length,
        totalRevenue,
        totalProducts: products?.length || 0,
        averageSale
      });

      const productSales = sales.reduce((acc: any, sale: any) => {
        const productName = sale.products?.name || 'Unknown';
        if (!acc[productName]) {
          acc[productName] = { name: productName, quantity: 0, revenue: 0 };
        }
        acc[productName].quantity += sale.quantity;
        acc[productName].revenue += parseFloat(sale.total_amount);
        return acc;
      }, {});

      const sortedProducts = Object.values(productSales)
        .sort((a: any, b: any) => b.revenue - a.revenue)
        .slice(0, 5);

      setTopProducts(sortedProducts);
    }

    setLoading(false);
  };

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
              <div className="bg-gradient-to-br from-purple-600 to-purple-700 p-2 rounded-lg">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900">Reports & Analytics</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-slate-400" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="90days">Last 90 Days</option>
            </select>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-2">
                  <ShoppingCart className="w-8 h-8 text-blue-600" />
                  <span className="text-2xl font-bold text-slate-900">{stats.totalSales}</span>
                </div>
                <h3 className="text-sm font-semibold text-slate-600">Total Sales</h3>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-2">
                  <DollarSign className="w-8 h-8 text-green-600" />
                  <span className="text-2xl font-bold text-slate-900">₹{stats.totalRevenue.toFixed(0)}</span>
                </div>
                <h3 className="text-sm font-semibold text-slate-600">Total Revenue</h3>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-2">
                  <Package className="w-8 h-8 text-purple-600" />
                  <span className="text-2xl font-bold text-slate-900">{stats.totalProducts}</span>
                </div>
                <h3 className="text-sm font-semibold text-slate-600">Total Products</h3>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-2">
                  <TrendingUp className="w-8 h-8 text-orange-600" />
                  <span className="text-2xl font-bold text-slate-900">₹{stats.averageSale.toFixed(0)}</span>
                </div>
                <h3 className="text-sm font-semibold text-slate-600">Avg Sale Value</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-6">Sales Trend</h2>
                {salesData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={salesData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center">
                    <p className="text-slate-400">No sales data available</p>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-6">Revenue Trend</h2>
                {salesData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={salesData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="revenue" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center">
                    <p className="text-slate-400">No revenue data available</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-6">Top Selling Products</h2>
              {topProducts.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Rank</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Product</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Quantity Sold</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {topProducts.map((product: any, index: number) => (
                        <tr key={index} className="hover:bg-slate-50">
                          <td className="px-6 py-4 text-sm font-bold text-slate-900">#{index + 1}</td>
                          <td className="px-6 py-4 text-sm font-semibold text-slate-900">{product.name}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">{product.quantity} units</td>
                          <td className="px-6 py-4 text-sm font-bold text-green-600">₹{product.revenue.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-400">No sales data available</p>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
