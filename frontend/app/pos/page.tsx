"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Plus, Minus, LogOut, User, Loader2, Camera, Barcode } from 'lucide-react';
import { useAuth } from '@/src/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { productsApi, ordersApi } from '@/src/services/api';

type Product = {
  _id: string;
  name: string;
  price: number;
  weight: string;
  image: string;
  category: string;
  stockQuantity: number;
  description: string;
  barcode?: string;
  barcodeType?: string;
};

type SelectedItem = {
  _id: string;
  name: string;
  price: number;
  quantity: number;
  category: string;
  image: string;
};

const POSPage = () => {
  const { user, logout, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  
  // Redirect to login if not authenticated (but wait for auth to load)
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      console.log('POSPage: Not authenticated, redirecting to login');
      router.push('/auth/login');
    }
  }, [isAuthenticated, isLoading, router]);

  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);
  const [scanning, setScanning] = useState(false);

  // Checkout modal state
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [customerPhone, setCustomerPhone] = useState('');

  // Receipt state
  const [showReceipt, setShowReceipt] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<any>(null);

  const barcodeInputRef = useRef<HTMLInputElement>(null);

  // Fetch products and categories only when authenticated and not loading
  useEffect(() => {
    const fetchData = async () => {
      if (isLoading || !isAuthenticated) {
        console.log('POSPage: Skipping fetch - loading:', isLoading, 'authenticated:', isAuthenticated);
        return;
      }

      try {
        console.log('POSPage: Fetching products and categories...');
        setLoading(true);
        const [productsData, categoriesData] = await Promise.all([
          productsApi.getAll(),
          productsApi.getCategories()
        ]);
        setProducts(productsData);
        setCategories(['All', ...categoriesData]);
        console.log('POSPage: Data fetched successfully');
      } catch (err: any) {
        setError('Failed to load products');
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isLoading, isAuthenticated]);

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  const addToOrder = (product: Product) => {
    const existingItem = selectedItems.find(item => item._id === product._id);
    if (existingItem) {
      setSelectedItems(selectedItems.map(item =>
        item._id === product._id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setSelectedItems([...selectedItems, { 
        _id: product._id,
        name: product.name,
        price: product.price,
        quantity: 1,
        category: product.category,
        image: product.image
      }]);
    }
  };

  const updateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(id);
    } else {
      setSelectedItems(selectedItems.map(item =>
        item._id === id ? { ...item, quantity: newQuantity } : item
      ));
    }
  };

  const removeItem = (id: string) => {
    setSelectedItems(selectedItems.filter(item => item._id !== id));
  };

  const handleBarcodeSearch = async (barcode: string) => {
    if (!barcode.trim()) return;

    console.log('Starting barcode search for:', barcode);

    try {
      setScanning(true);
      console.log('Calling productsApi.getByBarcode...');
      const product = await productsApi.getByBarcode(barcode);
      console.log('Barcode search result:', product);
      
      if (product) {
        addToOrder(product);
        setBarcodeInput('');
        // Show success feedback
        console.log('Product found and added:', product.name);
      } else {
        console.log('No product found for barcode:', barcode);
        // You could add a toast notification here
        alert(`No product found for barcode: ${barcode}`);
      }
    } catch (error) {
      console.error('Error searching barcode:', error);
      console.error('Error details:', {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
      alert('Error searching barcode. Please try again.');
    } finally {
      setScanning(false);
    }
  };

  const handleBarcodeInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBarcodeInput(e.target.value);
  };

  const handleBarcodeInputKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleBarcodeSearch(barcodeInput);
    }
  };

  const handleBarcodeInputFocus = () => {
    // Auto-focus and select all text for easy scanning
    if (barcodeInputRef.current) {
      barcodeInputRef.current.select();
    }
  };

  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      alert('Please add items to your order');
      return;
    }
    setShowCheckoutModal(true);
  };

  const confirmOrder = async () => {
    try {
      const subtotal = selectedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      
      // Transform items to match backend schema (map _id to productId)
      const transformedItems = selectedItems.map(item => ({
        productId: item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        category: item.category,
        image: item.image
      }));

      const orderData = {
        items: transformedItems,
        subtotal,
        total: subtotal,
        status: 'completed',
        userId: user?._id,
        customerName,
        customerPhone,
        paymentMethod,
        paymentReference: paymentMethod === 'mpesa' ? `MPESA-${Date.now()}` : '',
        notes: 'POS order'
      };

      const savedOrder = await ordersApi.create(orderData);
      
      // Generate receipt data
      const receiptData = {
        ...savedOrder,
        items: selectedItems,
        customerName,
        customerPhone,
        paymentMethod,
        orderNumber: savedOrder._id || `ORD-${Date.now()}`,
        timestamp: new Date().toLocaleString('en-US', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        })
      };

      setCurrentOrder(receiptData);
      setShowReceipt(true);
      setShowCheckoutModal(false);
      
      // Clear cart and reset form
      setSelectedItems([]);
      setCustomerName('Walk-in Customer');
      setCustomerPhone('');
      setPaymentMethod('cash');
    } catch (err: any) {
      alert('Failed to place order: ' + err.message);
    }
  };

  const testBarcodeSystem = async () => {
    try {
      const result = await productsApi.testBarcodes();
      console.log('Barcode test result:', result);
      alert(`Barcode system test:\nTotal products: ${result.totalProducts}\nProducts with barcodes: ${result.productsWithBarcodes}\nSample barcodes: ${result.sampleBarcodes.map((p: any) => `${p.name}: ${p.barcode}`).join(', ')}`);
    } catch (error) {
      console.error('Barcode test failed:', error);
      alert('Barcode test failed. Check console for details.');
    }
  };

  // Print receipt function
  const printReceipt = () => {
    if (!currentOrder) return;
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const receiptHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt - ${currentOrder.orderNumber}</title>
          <style>
            body {
              font-family: 'Courier New', monospace;
              font-size: 12px;
              line-height: 1.4;
              margin: 0;
              padding: 20px;
              max-width: 300px;
            }
            .header {
              text-align: center;
              border-bottom: 1px dashed #000;
              padding-bottom: 10px;
              margin-bottom: 10px;
            }
            .header h1 {
              margin: 0;
              font-size: 16px;
              font-weight: bold;
            }
            .header p {
              margin: 5px 0;
              font-size: 10px;
            }
            .info {
              margin-bottom: 15px;
            }
            .info-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 3px;
            }
            .items {
              border-top: 1px dashed #000;
              border-bottom: 1px dashed #000;
              padding: 10px 0;
              margin: 15px 0;
            }
            .item {
              display: flex;
              justify-content: space-between;
              margin-bottom: 5px;
            }
            .item-name {
              flex: 1;
            }
            .item-details {
              font-size: 10px;
              color: #666;
            }
            .totals {
              margin-top: 15px;
            }
            .total-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 3px;
            }
            .total-final {
              font-weight: bold;
              font-size: 14px;
              border-top: 1px solid #000;
              padding-top: 5px;
            }
            .footer {
              text-align: center;
              margin-top: 20px;
              font-size: 10px;
            }
            @media print {
              body { margin: 0; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Jancota POS</h1>
            <p>Receipt</p>
          </div>
          
          <div class="info">
            <div class="info-row">
              <span>Order #:</span>
              <span>${currentOrder.orderNumber}</span>
            </div>
            <div class="info-row">
              <span>Date:</span>
              <span>${currentOrder.timestamp}</span>
            </div>
            <div class="info-row">
              <span>Customer:</span>
              <span>${currentOrder.customerName}</span>
            </div>
            ${currentOrder.customerPhone ? `
            <div class="info-row">
              <span>Phone:</span>
              <span>${currentOrder.customerPhone}</span>
            </div>
            ` : ''}
            <div class="info-row">
              <span>Payment:</span>
              <span>${currentOrder.paymentMethod.toUpperCase()}</span>
            </div>
            ${currentOrder.paymentReference ? `
            <div class="info-row">
              <span>Reference:</span>
              <span>${currentOrder.paymentReference}</span>
            </div>
            ` : ''}
          </div>
          
          <div class="items">
            ${currentOrder.items.map((item: any) => `
              <div class="item">
                <div class="item-name">
                  <div>${item.name}</div>
                  <div class="item-details">${item.quantity} x KSH ${item.price.toFixed(2)}</div>
                </div>
                <div>KSH ${(item.price * item.quantity).toFixed(2)}</div>
              </div>
            `).join('')}
          </div>
          
          <div class="totals">
            <div class="total-row">
              <span>Subtotal:</span>
              <span>KSH ${currentOrder.subtotal.toFixed(2)}</span>
            </div>
            <div class="total-row">
              <span>Tax:</span>
              <span>KSH 0.00</span>
            </div>
            <div class="total-row total-final">
              <span>TOTAL:</span>
              <span>KSH ${currentOrder.total.toFixed(2)}</span>
            </div>
          </div>
          
          <div class="footer">
            <p>Thank you for your purchase!</p>
            <p>Please come again</p>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(receiptHTML);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  const subtotal = selectedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const total = subtotal;

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  // Show loading state while auth is initializing
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading authentication...</p>
        </div>
      </div>
    );
  }

  // Don't render anything if not authenticated (will redirect)
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white shadow-sm border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-800">Jancota POS</h1>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <User className="w-4 h-4" />
                <span>Welcome, {user?.username || 'User'}</span>
              </div>
              {/* Test button - remove in production */}
              <button
                onClick={testBarcodeSystem}
                className="flex items-center space-x-2 px-4 py-2 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <span>Test Barcodes</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Checkout Modal */}
        {showCheckoutModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Complete Order</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Customer Phone (Optional)
                  </label>
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="cash">Cash</option>
                    <option value="mpesa">M-Pesa</option>
                    <option value="card">Card</option>
                  </select>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span>Subtotal:</span>
                    <span>KSH {subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Tax:</span>
                    <span>KSH 0.00</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg border-t pt-2">
                    <span>Total:</span>
                    <span>KSH {total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowCheckoutModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmOrder}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    Confirm Order
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Receipt Modal */}
        {showReceipt && currentOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
              <div className="text-center mb-4">
                <h2 className="text-xl font-bold">Jancota POS</h2>
                <p className="text-sm text-gray-600">Receipt</p>
              </div>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span>Order #:</span>
                  <span className="font-medium">{currentOrder.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Date:</span>
                  <span>{currentOrder.timestamp}</span>
                </div>
                <div className="flex justify-between">
                  <span>Customer:</span>
                  <span>{currentOrder.customerName}</span>
                </div>
                {currentOrder.customerPhone && (
                  <div className="flex justify-between">
                    <span>Phone:</span>
                    <span>{currentOrder.customerPhone}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Payment:</span>
                  <span className="capitalize">{currentOrder.paymentMethod}</span>
                </div>
                {currentOrder.paymentReference && (
                  <div className="flex justify-between">
                    <span>Reference:</span>
                    <span className="text-xs">{currentOrder.paymentReference}</span>
                  </div>
                )}
              </div>

              <div className="border-t border-b my-4 py-3">
                <div className="space-y-2">
                  {currentOrder.items.map((item: any, index: number) => (
                    <div key={index} className="flex justify-between text-sm">
                      <div className="flex-1">
                        <div className="font-medium">{item.name}</div>
                        <div className="text-gray-600">
                          {item.quantity} x KSH {item.price.toFixed(2)}
                        </div>
                      </div>
                      <div className="font-medium">
                        KSH {(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>KSH {currentOrder.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax:</span>
                  <span>KSH 0.00</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Total:</span>
                  <span>KSH {currentOrder.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="text-center mt-6 text-xs text-gray-600">
                <p>Thank you for your purchase!</p>
                <p>Please come again</p>
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowReceipt(false);
                    setCurrentOrder(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
                <button
                  onClick={printReceipt}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Print Receipt
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Barcode Scanner Section */}
        <div className="bg-white border-b px-6 py-4">
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <Barcode className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                ref={barcodeInputRef}
                type="text"
                placeholder="Scan barcode or enter manually..."
                value={barcodeInput}
                onChange={handleBarcodeInputChange}
                onKeyPress={handleBarcodeInputKeyPress}
                onFocus={handleBarcodeInputFocus}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                disabled={scanning}
              />
            </div>
            <button
              onClick={() => handleBarcodeSearch(barcodeInput)}
              disabled={!barcodeInput.trim() || scanning}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {scanning ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Camera className="w-4 h-4" />
              )}
              <span>{scanning ? 'Scanning...' : 'Scan'}</span>
            </button>
          </div>
        </div>

        {/* Search and Categories */}
        <div className="bg-white border-b px-6 py-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeCategory === category
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Products Grid */}
        <div className="flex-1 p-6 overflow-auto">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Loader2 className="animate-spin h-12 w-12 text-green-600 mx-auto mb-4" />
                <p className="text-gray-600">Loading products...</p>
              </div>
            </div>
          ) : error ? (
            <div className="text-center text-red-600">
              <p>{error}</p>
              <button 
                onClick={() => window.location.reload()} 
                className="mt-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredProducts.map((product) => (
                <div
                  key={product._id}
                  onClick={() => addToOrder(product)}
                  className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow cursor-pointer p-4"
                >
                  <div className="mb-3">
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="w-full h-24 object-cover rounded-md"
                    />
                  </div>
                  <div className="text-sm font-medium text-gray-800 mb-1">{product.name}</div>
                  <div className="text-xs text-gray-500 mb-2">{product.weight}</div>
                  <div className="text-lg font-bold text-green-600">
                    KSH {product.price.toFixed(2)}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Stock: {product.stockQuantity}
                  </div>
                  {product.barcode && (
                    <div className="text-xs text-gray-400 mt-1">
                      Barcode: {product.barcode}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Order Information Panel - Only for POS page */}
      <div className="w-96 bg-white shadow-lg border-l flex flex-col">
        <div className="p-4 border-b bg-gray-50">
          <h2 className="text-lg font-semibold text-gray-800">Order Information</h2>
        </div>
        
        {/* Order Items */}
        <div className="flex-1 overflow-auto p-4">
          {selectedItems.length === 0 ? (
            <div className="text-center text-gray-500 mt-8">
              <p>No items selected</p>
              <p className="text-sm">Click on products or scan barcodes to add them</p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedItems.map((item) => (
                <div key={item._id} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex-1 flex items-center gap-3">
                      <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-md border" />
                      <div>
                        <div className="font-medium text-sm text-gray-800">{item.name}</div>
                        <div className="text-xs text-gray-500">{item.category}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => removeItem(item._id)}
                      className="text-red-500 hover:text-red-700 ml-2"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                        className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-sm font-medium text-gray-800">
                      KSH {(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="p-4 border-t bg-gray-50">
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-medium">KSH {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold">
              <span>Total:</span>
              <span className="text-green-600">KSH {total.toFixed(2)}</span>
            </div>
          </div>
          <button
            onClick={handleCheckout}
            disabled={selectedItems.length === 0}
            className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all font-medium text-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default POSPage; 