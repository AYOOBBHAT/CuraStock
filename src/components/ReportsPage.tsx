import { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ArrowLeft, TrendingUp, Package, ShoppingCart, DollarSign, Calendar, Download } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState('daily');
  const [salesData, setSalesData] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalSales: 0,
    totalRevenue: 0,
    totalProducts: 0,
    averageSale: 0
  });
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [paymentBreakdown, setPaymentBreakdown] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  useEffect(() => {
    fetchReportData();
  }, [dateRange]);

  const fetchReportData = async () => {
    setLoading(true);

    let startDate = new Date();
    let groupBy = 'day';

    if (dateRange === 'daily') {
      startDate.setDate(startDate.getDate() - 7);
      groupBy = 'day';
    } else if (dateRange === 'weekly') {
      startDate.setDate(startDate.getDate() - 28);
      groupBy = 'week';
    } else if (dateRange === 'monthly') {
      startDate.setMonth(startDate.getMonth() - 6);
      groupBy = 'month';
    }

    const { data: sales } = await supabase
      .from('sales')
      .select('*, products(name)')
      .gte('sale_date', startDate.toISOString())
      .order('sale_date', { ascending: true });

    const { data: products } = await supabase.from('products').select('*');

    if (sales) {
      const groupedSales = sales.reduce((acc: any, sale: any) => {
        const date = new Date(sale.sale_date);
        let key = '';

        if (groupBy === 'day') {
          key = date.toLocaleDateString();
        } else if (groupBy === 'week') {
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          key = weekStart.toLocaleDateString();
        } else if (groupBy === 'month') {
          key = date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        }

        if (!acc[key]) {
          acc[key] = { date: key, sales: 0, revenue: 0 };
        }
        acc[key].sales += 1;
        acc[key].revenue += parseFloat(sale.total_amount);
        return acc;
      }, {});

      setSalesData(Object.values(groupedSales));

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

      const paymentMethods = sales.reduce((acc: any, sale: any) => {
        const method = sale.payment_method || 'Unknown';
        if (!acc[method]) {
          acc[method] = { name: method.toUpperCase(), value: 0, count: 0 };
        }
        acc[method].value += parseFloat(sale.total_amount);
        acc[method].count += 1;
        return acc;
      }, {});

      setPaymentBreakdown(Object.values(paymentMethods));
    }

    setLoading(false);
  };

  const exportToCSV = () => {
    const csvContent = [
      ['Date', 'Sales Count', 'Revenue'],
      ...salesData.map(item => [item.date, item.sales, item.revenue.toFixed(2)])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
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
          <div className="flex items-center space-x-3">
            <button
              onClick={exportToCSV}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-slate-400" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="daily">Daily (Last 7 Days)</option>
                <option value="weekly">Weekly (Last 4 Weeks)</option>
                <option value="monthly">Monthly (Last 6 Months)</option>
              </select>
            </div>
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

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-6">Top Selling Products</h2>
                {topProducts.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Rank</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Product</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Qty</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Revenue</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {topProducts.map((product: any, index: number) => (
                          <tr key={index} className="hover:bg-slate-50">
                            <td className="px-4 py-3 text-sm font-bold text-slate-900">#{index + 1}</td>
                            <td className="px-4 py-3 text-sm font-semibold text-slate-900">{product.name}</td>
                            <td className="px-4 py-3 text-sm text-slate-600">{product.quantity}</td>
                            <td className="px-4 py-3 text-sm font-bold text-green-600">₹{product.revenue.toFixed(0)}</td>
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

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-6">Payment Method Breakdown</h2>
                {paymentBreakdown.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={paymentBreakdown}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {paymentBreakdown.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="mt-6 space-y-3">
                      {paymentBreakdown.map((method: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div
                              className="w-4 h-4 rounded"
                              style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            ></div>
                            <span className="font-semibold text-slate-900">{method.name}</span>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-slate-900">₹{method.value.toFixed(0)}</p>
                            <p className="text-xs text-slate-600">{method.count} transactions</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <DollarSign className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-400">No payment data available</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
