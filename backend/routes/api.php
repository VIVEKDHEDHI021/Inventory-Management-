<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Models\Product;
use App\Models\Customer;
use App\Models\Category;
use App\Models\SalesInvoice;
use App\Models\SalesItem;
use Illuminate\Support\Facades\DB;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Dashboard stats endpoint
Route::get('/dashboard', function () {
    $totalSales = SalesInvoice::sum('grand_total');
    $totalPurchases = 89450.00; // Mocked purchase history
    $activeCustomers = Customer::count();
    
    // Low stock items count (stock_quantity < min_stock_level)
    $lowStockItems = Product::whereColumn('stock_quantity', '<', 'min_stock_level')->count();
    
    // Get low stock product details
    $lowStockProducts = Product::whereColumn('stock_quantity', '<', 'min_stock_level')
        ->with('category')
        ->get();

    // Sales trend (mocked for history, plus current real database sales)
    $salesTrend = [
        ['month' => 'Jan', 'sales' => 120000, 'purchases' => 80000],
        ['month' => 'Feb', 'sales' => 190000, 'purchases' => 110000],
        ['month' => 'Mar', 'sales' => 150000, 'purchases' => 100000],
        ['month' => 'Apr', 'sales' => 220000, 'purchases' => 140000],
        ['month' => 'May', 'sales' => 300000, 'purchases' => 170000],
        ['month' => 'Jun', 'sales' => $totalSales > 0 ? (145280 + $totalSales) : 145280, 'purchases' => 89450],
    ];

    // Recent sales
    $recentSales = SalesInvoice::with('customer')
        ->orderBy('created_at', 'desc')
        ->limit(6)
        ->get();

    return response()->json([
        'stats' => [
            'total_sales' => $totalSales > 0 ? (145280.00 + $totalSales) : 145280.00,
            'total_purchases' => $totalPurchases,
            'active_customers' => $activeCustomers,
            'low_stock_count' => $lowStockItems,
        ],
        'low_stock_products' => $lowStockProducts,
        'sales_trend' => $salesTrend,
        'recent_sales' => $recentSales,
    ]);
});

// Products catalog endpoint
Route::get('/products', function () {
    return response()->json(Product::with('category')->orderBy('created_at', 'desc')->get());
});

// Create product
Route::post('/products', function (Request $request) {
    $validated = $request->validate([
        'sku' => 'required|string|unique:products,sku',
        'name' => 'required|string|max:255',
        'category_id' => 'required|exists:categories,id',
        'barcode' => 'nullable|string|unique:products,barcode',
        'purchase_price' => 'required|numeric|min:0',
        'sales_price' => 'required|numeric|min:0',
        'stock_quantity' => 'required|numeric|min:0',
        'min_stock_level' => 'required|integer|min:0',
        'gst_rate' => 'required|numeric|min:0|max:100',
    ]);

    $product = Product::create($validated);
    return response()->json($product->load('category'), 201);
});

// Delete product
Route::delete('/products/{id}', function ($id) {
    $product = Product::findOrFail($id);
    $product->delete();
    return response()->json(['message' => 'Product deleted successfully']);
});

// Categories list
Route::get('/categories', function () {
    return response()->json(Category::all());
});

// Customers list
Route::get('/customers', function () {
    return response()->json(Customer::all());
});

// Process POS Billing
Route::post('/sales/invoice', function (Request $request) {
    $validated = $request->validate([
        'customer_id' => 'required|exists:customers,id',
        'items' => 'required|array|min:1',
        'items.*.product_id' => 'required|exists:products,id',
        'items.*.quantity' => 'required|numeric|min:0.01',
        'items.*.unit_price' => 'required|numeric|min:0',
        'discount_amount' => 'nullable|numeric|min:0',
        'paid_amount' => 'nullable|numeric|min:0',
    ]);

    try {
        $result = DB::transaction(function () use ($validated) {
            $customer = Customer::findOrFail($validated['customer_id']);
            
            $subTotal = 0;
            $taxTotal = 0;
            $itemsData = [];

            foreach ($validated['items'] as $item) {
                $product = Product::findOrFail($item['product_id']);
                
                // Allow optimistic checkout but throw validation error if stock is insufficient
                if ($product->stock_quantity < $item['quantity']) {
                    return response()->json([
                        'error' => "Insufficient stock for product: {$product->name}. Available: {$product->stock_quantity}"
                    ], 422);
                }

                $lineTotal = $item['quantity'] * $item['unit_price'];
                $lineTax = $lineTotal * ($product->gst_rate / 100);
                
                $subTotal += $lineTotal;
                $taxTotal += $lineTax;

                $itemsData[] = [
                    'product_id' => $product->id,
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'tax_rate' => $product->gst_rate,
                    'tax_amount' => $lineTax,
                    'total_amount' => $lineTotal + $lineTax,
                ];

                // Decrement stock
                $product->decrement('stock_quantity', $item['quantity']);
            }

            $discount = $validated['discount_amount'] ?? 0;
            $grandTotal = $subTotal + $taxTotal - $discount;
            $paid = $validated['paid_amount'] ?? 0;
            $outstanding = max(0, $grandTotal - $paid);

            // Determine status
            $status = 'unpaid';
            if ($outstanding == 0) {
                $status = 'paid';
            } elseif ($paid > 0) {
                $status = 'partial';
            }

            // Generate Invoice Number
            $invoiceNumber = 'INV-' . date('Ymd') . '-' . strtoupper(substr(uniqid(), -4));

            // Create Invoice
            $invoice = SalesInvoice::create([
                'invoice_number' => $invoiceNumber,
                'customer_id' => $customer->id,
                'invoice_date' => now(),
                'sub_total' => $subTotal,
                'tax_total' => $taxTotal,
                'discount_amount' => $discount,
                'grand_total' => $grandTotal,
                'paid_amount' => $paid,
                'outstanding_amount' => $outstanding,
                'status' => $status,
            ]);

            // Create Invoice Items
            foreach ($itemsData as $item) {
                $item['sales_invoice_id'] = $invoice->id;
                SalesItem::create($item);
            }

            // Update Customer Outstanding Balance
            if ($outstanding > 0) {
                $customer->increment('outstanding_balance', $outstanding);
            }

            return [
                'message' => 'Invoice generated successfully',
                'invoice' => $invoice->load('customer')
            ];
        });

        if (is_array($result)) {
            return response()->json($result, 201);
        }
        return $result; // returns error response if early exit
    } catch (\Exception $e) {
        return response()->json(['error' => $e->getMessage()], 500);
    }
});
