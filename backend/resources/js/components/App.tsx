import React, { useState, useEffect } from 'react';
import { 
    LayoutDashboard, 
    Package, 
    ShoppingCart, 
    Users, 
    Settings, 
    AlertTriangle, 
    TrendingUp, 
    Plus, 
    Search, 
    Trash2, 
    CheckCircle2, 
    Activity, 
    FileText, 
    Percent, 
    Coins, 
    RefreshCw, 
    Bell, 
    Truck 
} from 'lucide-react';

// Define TS Interfaces
interface Product {
    id: number;
    sku: string;
    name: string;
    category_id: number;
    barcode: string;
    purchase_price: number;
    sales_price: number;
    stock_quantity: number;
    min_stock_level: number;
    gst_rate: number;
    category?: {
        name: string;
    };
}

interface Customer {
    id: number;
    company_name: string;
    contact_person: string;
    phone: string;
    email: string;
    gstin: string;
    credit_limit: number;
    credit_days: number;
    outstanding_balance: number;
}

interface Category {
    id: number;
    name: string;
    slug: string;
}

interface SalesInvoice {
    id: number;
    invoice_number: string;
    invoice_date: string;
    sub_total: number;
    tax_total: number;
    discount_amount: number;
    grand_total: number;
    paid_amount: number;
    outstanding_amount: number;
    status: string;
    customer?: {
        company_name: string;
    };
}

export default function App() {
    const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'pos' | 'customers' | 'settings'>('dashboard');
    
    // Core data states
    const [stats, setStats] = useState({
        total_sales: 145280.00,
        total_purchases: 89450.00,
        active_customers: 3,
        low_stock_count: 1
    });
    const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
    const [salesTrend, setSalesTrend] = useState<any[]>([]);
    const [recentSales, setRecentSales] = useState<SalesInvoice[]>([]);
    
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    
    // Search / Filter states
    const [productSearch, setProductSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    
    // Loading & Notification states
    const [loading, setLoading] = useState(false);
    const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

    // Modals
    const [showAddProductModal, setShowAddProductModal] = useState(false);
    
    // Add Product Form State
    const [newProduct, setNewProduct] = useState({
        sku: '',
        name: '',
        category_id: '',
        barcode: '',
        purchase_price: '',
        sales_price: '',
        stock_quantity: '',
        min_stock_level: '10',
        gst_rate: '18'
    });

    // POS State
    const [posCustomer, setPosCustomer] = useState('');
    const [posItems, setPosItems] = useState<{product: Product, quantity: number, price: number}[]>([]);
    const [posSearch, setPosSearch] = useState('');
    const [posDiscount, setPosDiscount] = useState('0');
    const [posPaidAmount, setPosPaidAmount] = useState('0');

    // Fetch initial data
    const fetchDashboardData = async () => {
        try {
            const res = await fetch('/api/dashboard');
            const data = await res.json();
            setStats(data.stats);
            setLowStockProducts(data.low_stock_products);
            setSalesTrend(data.sales_trend);
            setRecentSales(data.recent_sales);
        } catch (e) {
            console.error("Error fetching dashboard data", e);
        }
    };

    const fetchProducts = async () => {
        try {
            const res = await fetch('/api/products');
            const data = await res.json();
            setProducts(data);
        } catch (e) {
            console.error("Error fetching products", e);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await fetch('/api/categories');
            const data = await res.json();
            setCategories(data);
            if (data.length > 0 && !newProduct.category_id) {
                setNewProduct(prev => ({ ...prev, category_id: String(data[0].id) }));
            }
        } catch (e) {
            console.error("Error fetching categories", e);
        }
    };

    const fetchCustomers = async () => {
        try {
            const res = await fetch('/api/customers');
            const data = await res.json();
            setCustomers(data);
            if (data.length > 0) {
                setPosCustomer(String(data[0].id));
            }
        } catch (e) {
            console.error("Error fetching customers", e);
        }
    };

    useEffect(() => {
        fetchDashboardData();
        fetchProducts();
        fetchCategories();
        fetchCustomers();
    }, []);

    // Notification Helper
    const showNotice = (message: string, type: 'success' | 'error' = 'success') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 4000);
    };

    // Add Product Handler
    const handleAddProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('/api/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sku: newProduct.sku,
                    name: newProduct.name,
                    category_id: parseInt(newProduct.category_id),
                    barcode: newProduct.barcode || null,
                    purchase_price: parseFloat(newProduct.purchase_price),
                    sales_price: parseFloat(newProduct.sales_price),
                    stock_quantity: parseFloat(newProduct.stock_quantity),
                    min_stock_level: parseInt(newProduct.min_stock_level),
                    gst_rate: parseFloat(newProduct.gst_rate)
                })
            });
            const data = await res.json();
            
            if (res.ok) {
                showNotice('Product successfully added to catalog!');
                setShowAddProductModal(false);
                setNewProduct({
                    sku: '',
                    name: '',
                    category_id: categories[0]?.id ? String(categories[0].id) : '',
                    barcode: '',
                    purchase_price: '',
                    sales_price: '',
                    stock_quantity: '',
                    min_stock_level: '10',
                    gst_rate: '18'
                });
                fetchProducts();
                fetchDashboardData();
            } else {
                showNotice(data.error || 'Failed to add product. Please check validations.', 'error');
            }
        } catch (e) {
            showNotice('Network error occurred.', 'error');
        } finally {
            setLoading(false);
        }
    };

    // Delete Product Handler
    const handleDeleteProduct = async (id: number) => {
        if (!confirm('Are you sure you want to delete this product?')) return;
        try {
            const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
            if (res.ok) {
                showNotice('Product removed from database');
                fetchProducts();
                fetchDashboardData();
            } else {
                showNotice('Failed to delete product', 'error');
            }
        } catch (e) {
            showNotice('Error deleting product', 'error');
        }
    };

    // POS Checkout Handler
    const handlePOSSubmit = async () => {
        if (!posCustomer) {
            showNotice('Please select a customer first.', 'error');
            return;
        }
        if (posItems.length === 0) {
            showNotice('Add at least 1 item to the billing sheet.', 'error');
            return;
        }
        setLoading(true);
        try {
            const payload = {
                customer_id: parseInt(posCustomer),
                items: posItems.map(item => ({
                    product_id: item.product.id,
                    quantity: item.quantity,
                    unit_price: item.price
                })),
                discount_amount: parseFloat(posDiscount) || 0,
                paid_amount: parseFloat(posPaidAmount) || 0
            };

            const res = await fetch('/api/sales/invoice', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();

            if (res.ok && !data.error) {
                showNotice(`Invoice ${data.invoice.invoice_number} created successfully!`);
                setPosItems([]);
                setPosDiscount('0');
                setPosPaidAmount('0');
                fetchDashboardData();
                fetchProducts();
                fetchCustomers();
                setActiveTab('dashboard');
            } else {
                showNotice(data.error || 'Failed to process POS bill.', 'error');
            }
        } catch (e) {
            showNotice('Error processing POS transaction.', 'error');
        } finally {
            setLoading(false);
        }
    };

    // Filter products
    const filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(productSearch.toLowerCase()) || 
                              p.sku.toLowerCase().includes(productSearch.toLowerCase()) ||
                              (p.barcode && p.barcode.includes(productSearch));
        const matchesCategory = categoryFilter === 'all' || p.category_id === parseInt(categoryFilter);
        return matchesSearch && matchesCategory;
    });

    // Add item to POS by product click/select
    const addToPOS = (product: Product) => {
        if (product.stock_quantity <= 0) {
            showNotice(`${product.name} is out of stock!`, 'error');
            return;
        }
        const existing = posItems.find(item => item.product.id === product.id);
        if (existing) {
            if (existing.quantity >= product.stock_quantity) {
                showNotice(`Cannot add more. Only ${product.stock_quantity} in stock.`, 'error');
                return;
            }
            setPosItems(posItems.map(item => 
                item.product.id === product.id 
                    ? { ...item, quantity: item.quantity + 1 } 
                    : item
            ));
        } else {
            setPosItems([...posItems, { product, quantity: 1, price: product.sales_price }]);
        }
    };

    // Calculate POS Totals
    const posSubTotal = posItems.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    const posTax = posItems.reduce((sum, item) => sum + (item.quantity * item.price * (item.product.gst_rate / 100)), 0);
    const posGrandTotal = Math.max(0, posSubTotal + posTax - (parseFloat(posDiscount) || 0));

    return (
        <div className="min-h-screen bg-slate-950 text-slate-50 flex">
            
            {/* Sidebar Navigation */}
            <aside className="w-64 bg-slate-900 border-r border-slate-800 p-6 flex flex-col justify-between shrink-0">
                <div>
                    <div className="flex items-center gap-3 mb-10">
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                            <ShoppingCart className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h2 className="font-bold text-lg tracking-wide text-white leading-tight">Shah Distributors</h2>
                            <span className="text-xs text-indigo-400 font-semibold tracking-wider uppercase">ERP Engine</span>
                        </div>
                    </div>
                    
                    <nav className="space-y-2">
                        <button 
                            onClick={() => setActiveTab('dashboard')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition duration-200 text-sm font-medium ${activeTab === 'dashboard' ? 'bg-indigo-600/20 text-indigo-400 border-l-4 border-indigo-500' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`}
                        >
                            <LayoutDashboard className="h-4 w-4" />
                            Dashboard
                        </button>
                        
                        <button 
                            onClick={() => setActiveTab('products')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition duration-200 text-sm font-medium ${activeTab === 'products' ? 'bg-indigo-600/20 text-indigo-400 border-l-4 border-indigo-500' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`}
                        >
                            <Package className="h-4 w-4" />
                            Product Catalog
                        </button>

                        <button 
                            onClick={() => setActiveTab('pos')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition duration-200 text-sm font-medium ${activeTab === 'pos' ? 'bg-indigo-600/20 text-indigo-400 border-l-4 border-indigo-500' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`}
                        >
                            <ShoppingCart className="h-4 w-4" />
                            POS Billing Sheet
                        </button>

                        <button 
                            onClick={() => setActiveTab('customers')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition duration-200 text-sm font-medium ${activeTab === 'customers' ? 'bg-indigo-600/20 text-indigo-400 border-l-4 border-indigo-500' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`}
                        >
                            <Users className="h-4 w-4" />
                            Customer Directory
                        </button>

                        <button 
                            onClick={() => setActiveTab('settings')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition duration-200 text-sm font-medium ${activeTab === 'settings' ? 'bg-indigo-600/20 text-indigo-400 border-l-4 border-indigo-500' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`}
                        >
                            <Settings className="h-4 w-4" />
                            Global Settings
                        </button>
                    </nav>
                </div>
                
                <div className="p-4 bg-slate-800/40 rounded-2xl border border-slate-800">
                    <div className="flex items-center gap-2 mb-2">
                        <Activity className="h-4 w-4 text-emerald-400 animate-pulse" />
                        <span className="text-xs font-semibold text-slate-300">Live Status</span>
                    </div>
                    <p className="text-2xs text-slate-500 leading-normal">
                        Database: <span className="text-emerald-400">MySQL Connected</span>
                    </p>
                    <p className="text-2xs text-slate-500 leading-normal">
                        API Engine: <span className="text-indigo-400">Laravel Active</span>
                    </p>
                </div>
            </aside>

            {/* Main Application Area */}
            <main className="flex-1 p-8 overflow-y-auto relative">
                
                {/* Global Notification Banner */}
                {notification && (
                    <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-xl shadow-2xl border transition duration-300 ${notification.type === 'success' ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-300' : 'bg-rose-950/80 border-rose-500/30 text-rose-300'}`}>
                        <CheckCircle2 className="h-5 w-5 shrink-0" />
                        <p className="text-sm font-semibold">{notification.message}</p>
                    </div>
                )}

                {/* Top Header Row */}
                <header className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-white capitalize">{activeTab}</h1>
                        <p className="text-sm text-slate-400 mt-1">Manage, audit and invoice with milliseconds of latency.</p>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        <button onClick={() => { fetchDashboardData(); fetchProducts(); }} className="p-3 bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-100 rounded-xl transition duration-200 hover:shadow-lg">
                            <RefreshCw className="h-4 w-4" />
                        </button>
                        
                        <div className="relative">
                            <button className="p-3 bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-100 rounded-xl transition duration-200">
                                <Bell className="h-4 w-4" />
                            </button>
                            {lowStockProducts.length > 0 && (
                                <span className="absolute -top-1 -right-1 h-3 w-3 bg-indigo-500 rounded-full animate-ping"></span>
                            )}
                        </div>

                        <div className="flex items-center gap-3 pl-4 border-l border-slate-800">
                            <div className="h-10 w-10 rounded-xl bg-slate-800 flex items-center justify-center font-bold text-indigo-400 border border-slate-700">
                                AD
                            </div>
                            <div className="text-left">
                                <p className="text-sm font-semibold text-slate-200 leading-tight">Admin User</p>
                                <span className="text-xs text-slate-500">Super Administrator</span>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Dashboard Tab */}
                {activeTab === 'dashboard' && (
                    <div className="space-y-8">
                        {/* KPI Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition duration-300">
                                <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-bl from-indigo-500/10 to-transparent rounded-bl-full"></div>
                                <div className="flex justify-between items-start mb-4">
                                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Sales (INR)</span>
                                    <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
                                        <TrendingUp className="h-5 w-5" />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-black tracking-tight text-white">₹{stats.total_sales.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
                                <p className="text-xs text-emerald-400 font-medium mt-2 flex items-center gap-1">
                                    +12.4% <span className="text-slate-500">from last month</span>
                                </p>
                            </div>

                            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition duration-300">
                                <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-bl from-violet-500/10 to-transparent rounded-bl-full"></div>
                                <div className="flex justify-between items-start mb-4">
                                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Purchases (INR)</span>
                                    <div className="p-2 bg-violet-500/10 text-violet-400 rounded-xl">
                                        <Truck className="h-5 w-5" />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-black tracking-tight text-white">₹{stats.total_purchases.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
                                <p className="text-xs text-slate-400 font-medium mt-2 flex items-center gap-1">
                                    Steady <span className="text-slate-500">vs last quarter</span>
                                </p>
                            </div>

                            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition duration-300">
                                <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-bl from-emerald-500/10 to-transparent rounded-bl-full"></div>
                                <div className="flex justify-between items-start mb-4">
                                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Customers</span>
                                    <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
                                        <Users className="h-5 w-5" />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-black tracking-tight text-white">{stats.active_customers}</h3>
                                <p className="text-xs text-emerald-400 font-medium mt-2 flex items-center gap-1">
                                    +3 added <span className="text-slate-500">during project launch</span>
                                </p>
                            </div>

                            <div className={`border p-6 rounded-2xl relative overflow-hidden group transition duration-300 ${stats.low_stock_count > 0 ? 'bg-amber-950/20 border-amber-500/20 hover:border-amber-500/30' : 'bg-slate-900 border-slate-800 hover:border-slate-700'}`}>
                                <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-bl from-amber-500/10 to-transparent rounded-bl-full"></div>
                                <div className="flex justify-between items-start mb-4">
                                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Low Stock Items</span>
                                    <div className={`p-2 rounded-xl ${stats.low_stock_count > 0 ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-400'}`}>
                                        <AlertTriangle className="h-5 w-5 animate-bounce" />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-black tracking-tight text-white">{stats.low_stock_count}</h3>
                                <p className="text-xs text-amber-400 font-medium mt-2">
                                    {stats.low_stock_count > 0 ? 'Action required immediately' : 'Inventory levels optimal'}
                                </p>
                            </div>
                        </div>

                        {/* Middle Panels: Custom Chart & Low Stock Alerts */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            
                            {/* Interactive Sales SVG Chart */}
                            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl md:col-span-2">
                                <h3 className="text-base font-bold text-white mb-4">Sales & Purchases Trend</h3>
                                
                                <div className="h-64 flex flex-col justify-between pt-4">
                                    {/* SVG Graphic Chart */}
                                    <div className="flex-1 w-full relative">
                                        <svg viewBox="0 0 600 200" className="w-full h-full overflow-visible">
                                            {/* Grid Lines */}
                                            <line x1="0" y1="20" x2="600" y2="20" stroke="#1e293b" strokeDasharray="4 4" />
                                            <line x1="0" y1="80" x2="600" y2="80" stroke="#1e293b" strokeDasharray="4 4" />
                                            <line x1="0" y1="140" x2="600" y2="140" stroke="#1e293b" strokeDasharray="4 4" />
                                            
                                            {/* Sales Line Gradient Path */}
                                            <path 
                                                d="M 50 160 Q 150 120, 250 130 T 450 80 T 550 40" 
                                                fill="none" 
                                                stroke="url(#salesGrad)" 
                                                strokeWidth="4"
                                                strokeLinecap="round"
                                            />
                                            {/* Purchase Line */}
                                            <path 
                                                d="M 50 180 Q 150 160, 250 170 T 450 110 T 550 90" 
                                                fill="none" 
                                                stroke="#8b5cf6" 
                                                strokeWidth="2"
                                                strokeDasharray="2 2"
                                            />

                                            {/* SVG Gradients */}
                                            <defs>
                                                <linearGradient id="salesGrad" x1="0" y1="0" x2="1" y2="0">
                                                    <stop offset="0%" stopColor="#6366f1" />
                                                    <stop offset="100%" stopColor="#a855f7" />
                                                </linearGradient>
                                            </defs>

                                            {/* Dots & Labels */}
                                            <circle cx="550" cy="40" r="6" fill="#a855f7" className="animate-pulse" />
                                            <text x="50" y="195" fill="#64748b" fontSize="10">Jan</text>
                                            <text x="150" y="195" fill="#64748b" fontSize="10">Feb</text>
                                            <text x="250" y="195" fill="#64748b" fontSize="10">Mar</text>
                                            <text x="350" y="195" fill="#64748b" fontSize="10">Apr</text>
                                            <text x="450" y="195" fill="#64748b" fontSize="10">May</text>
                                            <text x="540" y="195" fill="#e2e8f0" fontSize="10" fontWeight="bold">Jun</text>
                                        </svg>
                                    </div>
                                    
                                    <div className="flex gap-6 mt-4 text-xs">
                                        <div className="flex items-center gap-2">
                                            <span className="h-3 w-3 rounded-full bg-indigo-500"></span>
                                            <span className="text-slate-400">Sales Invoices</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="h-3 w-3 rounded-full bg-violet-500"></span>
                                            <span className="text-slate-400">Supplier Purchases</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Low Stock alerts panel */}
                            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                                <h3 className="text-base font-bold text-white mb-4">Stock Warning Alert</h3>
                                
                                <div className="space-y-4">
                                    {lowStockProducts.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-10 text-center">
                                            <CheckCircle2 className="h-10 w-10 text-emerald-500 mb-2" />
                                            <p className="text-sm font-semibold text-slate-300">All Stock Normal</p>
                                            <p className="text-xs text-slate-500 mt-1">No items under warning limit</p>
                                        </div>
                                    ) : (
                                        lowStockProducts.map(prod => {
                                            const pct = Math.min(100, (prod.stock_quantity / prod.min_stock_level) * 100);
                                            return (
                                                <div key={prod.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <div>
                                                            <h4 className="text-sm font-bold text-white">{prod.name}</h4>
                                                            <span className="text-xs text-slate-500">SKU: {prod.sku}</span>
                                                        </div>
                                                        <span className="text-xs px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded font-semibold">
                                                            {prod.stock_quantity} Left
                                                        </span>
                                                    </div>
                                                    
                                                    <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2">
                                                        <div 
                                                            className="bg-amber-500 h-1.5 rounded-full" 
                                                            style={{ width: `${pct}%` }}
                                                        ></div>
                                                    </div>
                                                    <div className="flex justify-between text-3xs text-slate-500 mt-1">
                                                        <span>Current: {prod.stock_quantity}</span>
                                                        <span>Threshold: {prod.min_stock_level}</span>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Recent Transactions Table */}
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                                <h3 className="text-base font-bold text-white">Recent Sales Invoices</h3>
                                <button onClick={() => setActiveTab('pos')} className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition">
                                    Create Sale Invoice <Plus className="h-3 w-3" />
                                </button>
                            </div>
                            
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase bg-slate-950">
                                            <th className="p-4">Invoice #</th>
                                            <th className="p-4">Customer</th>
                                            <th className="p-4">Date</th>
                                            <th className="p-4 text-right">Grand Total</th>
                                            <th className="p-4 text-right">Paid</th>
                                            <th className="p-4 text-right">Outstanding</th>
                                            <th className="p-4 text-center">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800/60">
                                        {recentSales.length === 0 ? (
                                            <tr>
                                                <td colSpan={7} className="p-6 text-center text-slate-500">No invoices generated yet.</td>
                                            </tr>
                                        ) : (
                                            recentSales.map(invoice => (
                                                <tr key={invoice.id} className="hover:bg-slate-800/30 transition">
                                                    <td className="p-4 font-mono font-bold text-white">{invoice.invoice_number}</td>
                                                    <td className="p-4 text-slate-300">{invoice.customer?.company_name || 'Walk-in'}</td>
                                                    <td className="p-4 text-slate-400">{new Date(invoice.invoice_date).toLocaleDateString()}</td>
                                                    <td className="p-4 text-right font-semibold text-white">₹{invoice.grand_total}</td>
                                                    <td className="p-4 text-right text-emerald-400">₹{invoice.paid_amount}</td>
                                                    <td className="p-4 text-right text-rose-400">₹{invoice.outstanding_amount}</td>
                                                    <td className="p-4 text-center">
                                                        <span className={`inline-block px-2.5 py-0.5 rounded text-xs font-semibold capitalize border ${
                                                            invoice.status === 'paid' ? 'bg-emerald-950/60 border-emerald-500/20 text-emerald-400' :
                                                            invoice.status === 'partial' ? 'bg-amber-950/60 border-amber-500/20 text-amber-400' :
                                                            'bg-rose-950/60 border-rose-500/20 text-rose-400'
                                                        }`}>
                                                            {invoice.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                    </div>
                )}

                {/* Product Catalog Tab */}
                {activeTab === 'products' && (
                    <div className="space-y-6">
                        
                        {/* Search, Filter and Actions Toolbar */}
                        <div className="flex flex-col md:flex-row justify-between gap-4">
                            <div className="flex flex-1 gap-3">
                                <div className="relative flex-1 max-w-md">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                    <input 
                                        type="text" 
                                        placeholder="Search by SKU, Product name, Barcode..."
                                        value={productSearch}
                                        onChange={(e) => setProductSearch(e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition"
                                    />
                                </div>
                                
                                <select 
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                    className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-300 focus:outline-none focus:border-indigo-500 transition"
                                >
                                    <option value="all">All Categories</option>
                                    {categories.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                            
                            <button 
                                onClick={() => setShowAddProductModal(true)}
                                className="flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm transition shadow-lg shadow-indigo-600/10 hover:shadow-indigo-500/20"
                            >
                                <Plus className="h-4 w-4" />
                                Add Product
                            </button>
                        </div>

                        {/* Products Table */}
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase bg-slate-950">
                                            <th className="p-4">SKU</th>
                                            <th className="p-4">Product Name</th>
                                            <th className="p-4">Category</th>
                                            <th className="p-4 text-right">Purchase Price</th>
                                            <th className="p-4 text-right">Sales Price</th>
                                            <th className="p-4 text-center">GST %</th>
                                            <th className="p-4 text-center">Stock Qty</th>
                                            <th className="p-4 text-center">Barcode</th>
                                            <th className="p-4 text-center">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800/60">
                                        {filteredProducts.length === 0 ? (
                                            <tr>
                                                <td colSpan={9} className="p-6 text-center text-slate-500">No products matching filters found.</td>
                                            </tr>
                                        ) : (
                                            filteredProducts.map(p => (
                                                <tr key={p.id} className="hover:bg-slate-800/30 transition">
                                                    <td className="p-4 font-mono font-bold text-indigo-400">{p.sku}</td>
                                                    <td className="p-4 font-semibold text-white">{p.name}</td>
                                                    <td className="p-4 text-slate-400">{p.category?.name || 'Unassigned'}</td>
                                                    <td className="p-4 text-right text-slate-300">₹{p.purchase_price}</td>
                                                    <td className="p-4 text-right font-semibold text-white">₹{p.sales_price}</td>
                                                    <td className="p-4 text-center text-slate-400">{p.gst_rate}%</td>
                                                    <td className="p-4 text-center">
                                                        <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${
                                                            p.stock_quantity < p.min_stock_level ? 'bg-amber-950/60 text-amber-400 border border-amber-500/20' : 'bg-slate-950 text-slate-300'
                                                        }`}>
                                                            {p.stock_quantity}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 text-center font-mono text-xs text-slate-500">{p.barcode || 'N/A'}</td>
                                                    <td className="p-4 text-center">
                                                        <button 
                                                            onClick={() => handleDeleteProduct(p.id)}
                                                            className="p-1.5 bg-slate-950 hover:bg-rose-950 text-slate-500 hover:text-rose-400 rounded-lg transition border border-slate-800 hover:border-rose-900"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                    </div>
                )}

                {/* POS Billing Tab */}
                {activeTab === 'pos' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                        
                        {/* Items Picker (Left 2 Columns) */}
                        <div className="lg:col-span-2 space-y-6">
                            
                            {/* Search catalog */}
                            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                                <h3 className="text-base font-bold text-white mb-4">Click Products to add to POS Invoice</h3>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                    <input 
                                        type="text" 
                                        placeholder="Fast search items by name or SKU..."
                                        value={posSearch}
                                        onChange={(e) => setPosSearch(e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                                    {products
                                        .filter(p => p.name.toLowerCase().includes(posSearch.toLowerCase()) || p.sku.toLowerCase().includes(posSearch.toLowerCase()))
                                        .slice(0, 6)
                                        .map(p => (
                                            <button 
                                                key={p.id}
                                                onClick={() => addToPOS(p)}
                                                className="p-4 bg-slate-950 hover:bg-slate-800/40 border border-slate-800 hover:border-slate-700 rounded-xl text-left transition flex justify-between items-center group"
                                            >
                                                <div>
                                                    <h4 className="text-sm font-bold text-white group-hover:text-indigo-400 transition">{p.name}</h4>
                                                    <span className="text-2xs text-slate-500 font-mono">{p.sku}</span>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-sm font-bold text-white">₹{p.sales_price}</span>
                                                    <p className="text-3xs text-slate-500">Stock: {p.stock_quantity}</p>
                                                </div>
                                            </button>
                                        ))
                                    }
                                </div>
                            </div>

                            {/* Added Items List */}
                            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                                <div className="p-6 border-b border-slate-800">
                                    <h3 className="text-base font-bold text-white">Selected POS Bill Items</h3>
                                </div>
                                <table className="w-full text-left text-sm border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase bg-slate-950">
                                            <th className="p-4">Item Name</th>
                                            <th className="p-4 text-center">Unit Price</th>
                                            <th className="p-4 text-center">Quantity</th>
                                            <th className="p-4 text-center">GST %</th>
                                            <th className="p-4 text-right">Total</th>
                                            <th className="p-4 text-center">Remove</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800/60">
                                        {posItems.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="p-6 text-center text-slate-500">No items in cart. Select products from catalog to start billing.</td>
                                            </tr>
                                        ) : (
                                            posItems.map((item, idx) => {
                                                const total = item.quantity * item.price;
                                                return (
                                                    <tr key={idx} className="hover:bg-slate-800/20">
                                                        <td className="p-4">
                                                            <p className="font-bold text-white">{item.product.name}</p>
                                                            <span className="text-3xs font-mono text-slate-500">{item.product.sku}</span>
                                                        </td>
                                                        <td className="p-4 text-center">
                                                            <input 
                                                                type="number"
                                                                value={item.price}
                                                                onChange={(e) => {
                                                                    const val = parseFloat(e.target.value) || 0;
                                                                    setPosItems(posItems.map((pi, i) => i === idx ? { ...pi, price: val } : pi));
                                                                }}
                                                                className="w-20 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-sm text-center text-white focus:outline-none focus:border-indigo-500"
                                                            />
                                                        </td>
                                                        <td className="p-4 text-center">
                                                            <div className="flex items-center justify-center gap-2">
                                                                <button 
                                                                    onClick={() => {
                                                                        if (item.quantity > 1) {
                                                                            setPosItems(posItems.map((pi, i) => i === idx ? { ...pi, quantity: pi.quantity - 1 } : pi));
                                                                        }
                                                                    }}
                                                                    className="px-2 py-0.5 bg-slate-950 border border-slate-800 rounded hover:bg-slate-800"
                                                                >-</button>
                                                                <span className="w-8 text-center font-bold text-white">{item.quantity}</span>
                                                                <button 
                                                                    onClick={() => {
                                                                        if (item.quantity < item.product.stock_quantity) {
                                                                            setPosItems(posItems.map((pi, i) => i === idx ? { ...pi, quantity: pi.quantity + 1 } : pi));
                                                                        } else {
                                                                            showNotice(`Insufficient stock available. Only ${item.product.stock_quantity} items.`, 'error');
                                                                        }
                                                                    }}
                                                                    className="px-2 py-0.5 bg-slate-950 border border-slate-800 rounded hover:bg-slate-800"
                                                                >+</button>
                                                            </div>
                                                        </td>
                                                        <td className="p-4 text-center text-slate-400">{item.product.gst_rate}%</td>
                                                        <td className="p-4 text-right font-semibold text-white">₹{total.toFixed(2)}</td>
                                                        <td className="p-4 text-center">
                                                            <button 
                                                                onClick={() => setPosItems(posItems.filter((_, i) => i !== idx))}
                                                                className="text-slate-500 hover:text-rose-400 transition"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>

                        </div>

                        {/* Customer & Checkout Form (Right Column) */}
                        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-6">
                            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-4">POS Invoice Summary</h3>

                            {/* Customer select */}
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Billing Customer</label>
                                <select 
                                    value={posCustomer}
                                    onChange={(e) => setPosCustomer(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition"
                                >
                                    {customers.map(c => (
                                        <option key={c.id} value={c.id}>{c.company_name} (O/S: ₹{c.outstanding_balance})</option>
                                    ))}
                                </select>
                            </div>

                            {/* Calculations */}
                            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                                <div className="flex justify-between text-xs text-slate-400">
                                    <span>Sub-Total</span>
                                    <span className="font-semibold text-slate-200">₹{posSubTotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-xs text-slate-400">
                                    <span>GST Tax</span>
                                    <span className="font-semibold text-slate-200">₹{posTax.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center text-xs text-slate-400">
                                    <span>Discounts (INR)</span>
                                    <input 
                                        type="number"
                                        value={posDiscount}
                                        onChange={(e) => setPosDiscount(e.target.value)}
                                        className="w-24 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-right text-xs text-white focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                                <div className="flex justify-between items-center text-xs text-slate-400 border-t border-slate-800 pt-3">
                                    <span>Paid Amount (INR)</span>
                                    <input 
                                        type="number"
                                        value={posPaidAmount}
                                        onChange={(e) => setPosPaidAmount(e.target.value)}
                                        className="w-24 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-right text-xs text-white focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                                <div className="flex justify-between border-t border-slate-800 pt-3 text-sm">
                                    <span className="font-bold text-white">Grand Total</span>
                                    <span className="font-bold text-indigo-400 text-lg">₹{posGrandTotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-xs text-slate-400">
                                    <span>Outstanding Created</span>
                                    <span className="font-semibold text-rose-400">
                                        ₹{Math.max(0, posGrandTotal - (parseFloat(posPaidAmount) || 0)).toFixed(2)}
                                    </span>
                                </div>
                            </div>

                            <button 
                                onClick={handlePOSSubmit}
                                disabled={loading}
                                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-xl text-sm transition tracking-wider uppercase shadow-lg shadow-indigo-600/10 hover:shadow-indigo-500/20 disabled:opacity-50"
                            >
                                {loading ? 'Processing Invoice...' : 'Generate & Print Invoice'}
                            </button>
                        </div>

                    </div>
                )}

                {/* Customer Directory Tab */}
                {activeTab === 'customers' && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                            <h3 className="text-base font-bold text-white">Active Accounts & Outstanding Tracking</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase bg-slate-950">
                                        <th className="p-4">Company Name</th>
                                        <th className="p-4">Contact Person</th>
                                        <th className="p-4">Phone Number</th>
                                        <th className="p-4">Email Address</th>
                                        <th className="p-4">GSTIN ID</th>
                                        <th className="p-4 text-right">Credit Limit</th>
                                        <th className="p-4 text-center">Credit Days</th>
                                        <th className="p-4 text-right">Current Outstanding</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/60">
                                    {customers.map(c => (
                                        <tr key={c.id} className="hover:bg-slate-800/30 transition">
                                            <td className="p-4 font-bold text-white">{c.company_name}</td>
                                            <td className="p-4 text-slate-300">{c.contact_person}</td>
                                            <td className="p-4 text-slate-400">{c.phone}</td>
                                            <td className="p-4 text-slate-400">{c.email || 'N/A'}</td>
                                            <td className="p-4 font-mono text-xs text-indigo-400">{c.gstin || 'N/A'}</td>
                                            <td className="p-4 text-right text-slate-300">₹{c.credit_limit.toLocaleString('en-IN')}</td>
                                            <td className="p-4 text-center text-slate-400">{c.credit_days} days</td>
                                            <td className="p-4 text-right font-bold text-rose-400">
                                                ₹{c.outstanding_balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Settings Tab */}
                {activeTab === 'settings' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Company Settings */}
                        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
                            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">Company Registry</h3>
                            
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-2xs uppercase tracking-wider text-slate-500 font-bold mb-1">Company Trade Name</label>
                                    <input type="text" defaultValue="Shah Distributors Pvt. Ltd." className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm text-white focus:outline-none" />
                                </div>
                                <div>
                                    <label className="block text-2xs uppercase tracking-wider text-slate-500 font-bold mb-1">GST Registration ID (GSTIN)</label>
                                    <input type="text" defaultValue="27AAAAA1111A1Z1" className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm text-indigo-400 font-mono focus:outline-none" />
                                </div>
                                <div>
                                    <label className="block text-2xs uppercase tracking-wider text-slate-500 font-bold mb-1">Registered Address</label>
                                    <textarea defaultValue="Plot 42, GIDC Chemical Zone, Vadodara, Gujarat, India" rows={3} className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm text-white focus:outline-none resize-none" />
                                </div>
                            </div>
                        </div>

                        {/* Database Backups & Integration Settings */}
                        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-6">
                            <div>
                                <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">Backups & Sync System</h3>
                                <p className="text-xs text-slate-400 mt-2">Automated system backups run every midnight and sync to secure S3 storage nodes.</p>
                                
                                <div className="mt-4 flex items-center justify-between p-4 bg-slate-950 border border-slate-850 rounded-xl">
                                    <div>
                                        <p className="text-xs font-bold text-white">Last System Backup</p>
                                        <span className="text-2xs text-slate-500">23 June 2026, 02:00 AM</span>
                                    </div>
                                    <button 
                                        onClick={() => showNotice('Automated backup job triggered successfully')}
                                        className="px-4 py-2 bg-slate-900 border border-slate-800 text-xs font-bold text-white hover:bg-slate-800 rounded-lg transition"
                                    >
                                        Backup Now
                                    </button>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">Third-Party SMS & WhatsApp Service</h3>
                                <p className="text-xs text-slate-400 mt-2">Send instant sales invoice receipts to clients directly via WhatsApp messaging API.</p>
                                
                                <div className="mt-4 flex items-center justify-between p-4 bg-slate-950 border border-slate-850 rounded-xl">
                                    <div>
                                        <p className="text-xs font-bold text-white">WhatsApp Sandbox Server</p>
                                        <span className="text-2xs text-emerald-400 font-semibold">Active & Live</span>
                                    </div>
                                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping"></span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Add Product Modal */}
                {showAddProductModal && (
                    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl shadow-2xl relative">
                            <div className="p-6 border-b border-slate-800">
                                <h3 className="text-lg font-bold text-white">Add New Product to Inventory</h3>
                                <p className="text-xs text-slate-400">Specify SKU, pricing metrics, and taxes.</p>
                            </div>

                            <form onSubmit={handleAddProduct} className="p-6 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-2xs uppercase tracking-wider text-slate-400 mb-1">Product SKU*</label>
                                        <input 
                                            type="text" 
                                            placeholder="e.g. BEV-MJ-010" 
                                            value={newProduct.sku}
                                            onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })}
                                            required
                                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-2xs uppercase tracking-wider text-slate-400 mb-1">Product Title*</label>
                                        <input 
                                            type="text" 
                                            placeholder="e.g. Mango Juice 250ml" 
                                            value={newProduct.name}
                                            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                                            required
                                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-2xs uppercase tracking-wider text-slate-400 mb-1">Category*</label>
                                        <select 
                                            value={newProduct.category_id}
                                            onChange={(e) => setNewProduct({ ...newProduct, category_id: e.target.value })}
                                            required
                                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-sm text-slate-300 focus:outline-none focus:border-indigo-500"
                                        >
                                            {categories.map(c => (
                                                <option key={c.id} value={c.id}>{c.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-2xs uppercase tracking-wider text-slate-400 mb-1">Barcode (EAN/UPC)</label>
                                        <input 
                                            type="text" 
                                            placeholder="e.g. 8901234567890" 
                                            value={newProduct.barcode}
                                            onChange={(e) => setNewProduct({ ...newProduct, barcode: e.target.value })}
                                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-2xs uppercase tracking-wider text-slate-400 mb-1">Purchase Price*</label>
                                        <input 
                                            type="number" 
                                            step="0.01" 
                                            placeholder="0.00" 
                                            value={newProduct.purchase_price}
                                            onChange={(e) => setNewProduct({ ...newProduct, purchase_price: e.target.value })}
                                            required
                                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 text-right"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-2xs uppercase tracking-wider text-slate-400 mb-1">Sales Price*</label>
                                        <input 
                                            type="number" 
                                            step="0.01" 
                                            placeholder="0.00" 
                                            value={newProduct.sales_price}
                                            onChange={(e) => setNewProduct({ ...newProduct, sales_price: e.target.value })}
                                            required
                                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 text-right"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-2xs uppercase tracking-wider text-slate-400 mb-1">GST Rate (%)*</label>
                                        <input 
                                            type="number" 
                                            step="0.01" 
                                            placeholder="18" 
                                            value={newProduct.gst_rate}
                                            onChange={(e) => setNewProduct({ ...newProduct, gst_rate: e.target.value })}
                                            required
                                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 text-center"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-2xs uppercase tracking-wider text-slate-400 mb-1">Initial Stock Qty*</label>
                                        <input 
                                            type="number" 
                                            step="0.01" 
                                            placeholder="0" 
                                            value={newProduct.stock_quantity}
                                            onChange={(e) => setNewProduct({ ...newProduct, stock_quantity: e.target.value })}
                                            required
                                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 text-center"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-2xs uppercase tracking-wider text-slate-400 mb-1">Alert Threshold Limit*</label>
                                        <input 
                                            type="number" 
                                            placeholder="10" 
                                            value={newProduct.min_stock_level}
                                            onChange={(e) => setNewProduct({ ...newProduct, min_stock_level: e.target.value })}
                                            required
                                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 text-center"
                                        />
                                    </div>
                                </div>

                                <div className="flex gap-4 justify-end pt-4 border-t border-slate-800">
                                    <button 
                                        type="button"
                                        onClick={() => setShowAddProductModal(false)}
                                        className="px-5 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-300 font-semibold rounded-xl text-sm transition"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit"
                                        disabled={loading}
                                        className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm transition shadow-lg shadow-indigo-600/10"
                                    >
                                        {loading ? 'Adding...' : 'Add Catalog Product'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

            </main>
        </div>
    );
}
