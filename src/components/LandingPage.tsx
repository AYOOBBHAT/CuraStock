import { ArrowRight, Package, TrendingUp, AlertTriangle, BarChart3, ShoppingCart, FileText } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const salesData = [
  { month: 'Jan', sales: 45000 },
  { month: 'Feb', sales: 52000 },
  { month: 'Mar', sales: 48000 },
  { month: 'Apr', sales: 61000 },
  { month: 'May', sales: 70000 },
  { month: 'Jun', sales: 85000 },
];

const categoryData = [
  { name: 'Antibiotics', value: 30, color: '#3b82f6' },
  { name: 'Painkillers', value: 25, color: '#10b981' },
  { name: 'Vitamins', value: 20, color: '#f59e0b' },
  { name: 'Cardiac', value: 15, color: '#ef4444' },
  { name: 'Others', value: 10, color: '#8b5cf6' },
];

const features = [
  {
    icon: Package,
    title: 'Smart Inventory Tracking',
    description: 'Real-time monitoring of stock levels with automated alerts for low inventory and expiring medicines.',
  },
  {
    icon: TrendingUp,
    title: 'Sales Analytics',
    description: 'Comprehensive insights into sales trends, revenue patterns, and product performance metrics.',
  },
  {
    icon: AlertTriangle,
    title: 'Expiry Management',
    description: 'Automated tracking of medicine expiry dates with advance notifications to minimize waste.',
  },
  {
    icon: BarChart3,
    title: 'Advanced Reporting',
    description: 'Generate detailed reports on inventory, sales, and transactions with customizable filters.',
  },
  {
    icon: ShoppingCart,
    title: 'Purchase Management',
    description: 'Streamline procurement process with supplier management and purchase order tracking.',
  },
  {
    icon: FileText,
    title: 'Batch Tracking',
    description: 'Track medicines by batch numbers for quality control and regulatory compliance.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-slate-200 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-2 rounded-lg">
                <Package className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                CuraStock
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => window.location.href = '/signin'}
                className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => window.location.href = '/signup'}
                className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-2 rounded-lg font-medium hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto mb-16">
            <div className="inline-block mb-4 px-4 py-2 bg-blue-100 rounded-full">
              <span className="text-blue-700 font-semibold text-sm">Smart Pharmacy Management</span>
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-slate-900 mb-6 leading-tight">
              Smarter Inventory for{' '}
              <span className="bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
                Healthier Care
              </span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              Transform your pharmacy operations with intelligent stock management, real-time analytics,
              and automated workflows designed for modern healthcare.
            </p>
            <button
              onClick={() => window.location.href = '/signup'}
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          {/* Demo Charts */}
          <div className="grid md:grid-cols-2 gap-8 mb-20">
            {/* Sales Growth Chart */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-slate-200">
              <div className="mb-4">
                <h3 className="text-xl font-bold text-slate-900 mb-1">Sales Growth Trend</h3>
                <p className="text-sm text-slate-500">6-month revenue performance</p>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }}
                    formatter={(value: number) => `$${value.toLocaleString()}`}
                  />
                  <Bar dataKey="sales" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-4 flex items-center justify-center space-x-2 text-emerald-600">
                <TrendingUp className="w-5 h-5" />
                <span className="font-semibold">+42% growth this quarter</span>
              </div>
            </div>

            {/* Category Distribution Chart */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-slate-200">
              <div className="mb-4">
                <h3 className="text-xl font-bold text-slate-900 mb-1">Inventory by Category</h3>
                <p className="text-sm text-slate-500">Current stock distribution</p>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 text-center">
                <span className="text-slate-600 font-medium">1,247 products across 5 categories</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4">
              Everything You Need to Manage Your Pharmacy
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Powerful features designed to streamline operations, reduce waste, and improve patient care.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group p-6 rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-xl transition-all duration-300 bg-white"
              >
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-3xl p-12 shadow-2xl">
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6">
              Ready to Transform Your Pharmacy?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Join hundreds of pharmacies already using CuraStock to optimize their operations.
            </p>
            <button
              onClick={() => window.location.href = '/signup'}
              className="inline-flex items-center space-x-2 bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              <span>Start Your Free Trial</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-2 rounded-lg">
              <Package className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">CuraStock</span>
          </div>
          <p className="text-sm">
            © 2025 CuraStock. Smarter inventory for healthier care.
          </p>
        </div>
      </footer>
    </div>
  );
}
