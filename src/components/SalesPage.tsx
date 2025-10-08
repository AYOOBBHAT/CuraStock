import { useState, useEffect } from 'react';
import { Search, Package, ArrowLeft, Plus, Minus, ShoppingCart } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Product {
  id: string;
  name: string;
  barcode: string;
  unit_price: number;
  packet_size: number;
  packet_price: number;
  stock_quantity: number;
}

export default function SalesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [saleType, setSaleType] = useState<'unit' | 'packet'>('unit');
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState<any[]>([]);

  useEffect(() => {
    if (searchTerm.length > 2) {
      searchProducts();
    }
  }, [searchTerm]);

  const searchProducts = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('products')
      .select('*')
      .ilike('name', `%${searchTerm}%`)
      .limit(5);

    setProducts(data || []);
    setLoading(false);
  };

  const calculateTotal = () => {
    if (!selectedProduct) return 0;
    const price = saleType === 'packet' ? selectedProduct.packet_price : selectedProduct.unit_price;
    return price * quantity;
  };

  const addToCart = () => {
    if (!selectedProduct) return;

    const cartItem = {
      product: selectedProduct,
      quantity,
      saleType,
      total: calculateTotal()
    };

    setCart([...cart, cartItem]);
    setSelectedProduct(null);
    setSearchTerm('');
    setQuantity(1);
  };

  const removeFromCart = (index: number) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const completeSale = async () => {
    const totalAmount = cart.reduce((sum, item) => sum + item.total, 0);

    for (const item of cart) {
      await supabase.from('sales').insert({
        product_id: item.product.id,
        quantity: item.quantity,
        sale_type: item.saleType,
        unit_price: item.saleType === 'packet' ? item.product.packet_price : item.product.unit_price,
        total_amount: item.total,
        payment_method: paymentMethod
      });

      const unitsToDeduct = item.saleType === 'packet'
        ? item.quantity * item.product.packet_size
        : item.quantity;

      await supabase
        .from('products')
        .update({ stock_quantity: item.product.stock_quantity - unitsToDeduct })
        .eq('id', item.product.id);
    }

    setCart([]);
    alert(`Sale completed! Total: ₹${totalAmount}`);
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.total, 0);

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
              <div className="bg-gradient-to-br from-green-600 to-green-700 p-2 rounded-lg">
                <ShoppingCart className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900">Sales Entry</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6">Product Search</h2>

            <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by product name or barcode..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            {loading && (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
              </div>
            )}

            {products.length > 0 && (
              <div className="space-y-2 mb-6">
                {products.map((product) => (
                  <button
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className="w-full p-4 border-2 border-slate-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-all text-left"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-slate-900">{product.name}</h3>
                        <p className="text-sm text-slate-600">Stock: {product.stock_quantity} units</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-slate-900">₹{product.unit_price}/unit</p>
                        <p className="text-sm text-slate-600">₹{product.packet_price}/packet</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {selectedProduct && (
              <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg">{selectedProduct.name}</h3>
                    <p className="text-sm text-slate-600">Available: {selectedProduct.stock_quantity} units</p>
                  </div>
                  <Package className="w-8 h-8 text-green-600" />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Sale Type</label>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setSaleType('unit')}
                      className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-colors ${
                        saleType === 'unit'
                          ? 'bg-green-600 text-white'
                          : 'bg-white text-slate-700 border-2 border-slate-300'
                      }`}
                    >
                      Unit (₹{selectedProduct.unit_price})
                    </button>
                    <button
                      onClick={() => setSaleType('packet')}
                      className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-colors ${
                        saleType === 'packet'
                          ? 'bg-green-600 text-white'
                          : 'bg-white text-slate-700 border-2 border-slate-300'
                      }`}
                    >
                      Packet (₹{selectedProduct.packet_price})
                    </button>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Quantity</label>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2 bg-white border-2 border-slate-300 rounded-lg hover:bg-slate-50"
                    >
                      <Minus className="w-5 h-5 text-slate-700" />
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-20 text-center py-2 border-2 border-slate-300 rounded-lg font-bold text-lg"
                    />
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-2 bg-white border-2 border-slate-300 rounded-lg hover:bg-slate-50"
                    >
                      <Plus className="w-5 h-5 text-slate-700" />
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 font-semibold">Total Amount:</span>
                    <span className="text-2xl font-bold text-green-600">₹{calculateTotal().toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={addToCart}
                  className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
                >
                  Add to Cart
                </button>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6">Shopping Cart</h2>

            {cart.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingCart className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">Cart is empty</p>
                <p className="text-sm text-slate-400 mt-1">Search and add products to cart</p>
              </div>
            ) : (
              <>
                <div className="space-y-3 mb-6 max-h-96 overflow-y-auto">
                  {cart.map((item, index) => (
                    <div key={index} className="bg-slate-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-slate-900">{item.product.name}</h3>
                        <button
                          onClick={() => removeFromCart(index)}
                          className="text-red-600 hover:text-red-700 text-sm font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="flex items-center justify-between text-sm text-slate-600">
                        <span>{item.quantity} × {item.saleType}</span>
                        <span className="font-bold text-slate-900">₹{item.total.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t-2 border-slate-200 pt-4 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-lg font-semibold text-slate-700">Total:</span>
                    <span className="text-3xl font-bold text-green-600">₹{cartTotal.toFixed(2)}</span>
                  </div>

                  <label className="block text-sm font-semibold text-slate-700 mb-2">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full p-3 border-2 border-slate-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="cash">Cash</option>
                    <option value="upi">UPI</option>
                    <option value="card">Card</option>
                    <option value="other">Other</option>
                  </select>

                  <button
                    onClick={completeSale}
                    className="w-full py-4 bg-green-600 text-white rounded-lg font-bold text-lg hover:bg-green-700 transition-colors"
                  >
                    Complete Sale
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
