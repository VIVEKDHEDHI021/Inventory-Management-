<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create Test User
        User::factory()->create([
            'name' => 'Admin User',
            'email' => 'admin@shah.com',
            'password' => bcrypt('password123'),
        ]);

        // Seed Categories
        $groceries = \App\Models\Category::create([
            'name' => 'Groceries',
            'slug' => 'groceries',
        ]);
        $beverages = \App\Models\Category::create([
            'name' => 'Beverages',
            'slug' => 'beverages',
        ]);
        $electronics = \App\Models\Category::create([
            'name' => 'Electronics',
            'slug' => 'electronics',
        ]);

        // Seed Products
        \App\Models\Product::create([
            'sku' => 'GRO-TS-001',
            'name' => 'Tata Salt 1kg',
            'category_id' => $groceries->id,
            'barcode' => '8901058002315',
            'purchase_price' => 20.00,
            'sales_price' => 28.00,
            'stock_quantity' => 120.00,
            'min_stock_level' => 15,
            'gst_rate' => 0.00,
        ]);

        \App\Models\Product::create([
            'sku' => 'GRO-PG-002',
            'name' => 'Parle-G 100g',
            'category_id' => $groceries->id,
            'barcode' => '8901719101235',
            'purchase_price' => 8.00,
            'sales_price' => 10.00,
            'stock_quantity' => 500.00,
            'min_stock_level' => 50,
            'gst_rate' => 5.00,
        ]);

        \App\Models\Product::create([
            'sku' => 'BEV-CC-001',
            'name' => 'Coca Cola 500ml',
            'category_id' => $beverages->id,
            'barcode' => '5449000000996',
            'purchase_price' => 30.00,
            'sales_price' => 40.00,
            'stock_quantity' => 8.00, // Trigger low stock alert!
            'min_stock_level' => 20,
            'gst_rate' => 18.00,
        ]);

        \App\Models\Product::create([
            'sku' => 'BEV-RB-002',
            'name' => 'Red Bull 250ml',
            'category_id' => $beverages->id,
            'barcode' => '9002490100070',
            'purchase_price' => 90.00,
            'sales_price' => 125.00,
            'stock_quantity' => 45.00,
            'min_stock_level' => 10,
            'gst_rate' => 28.00,
        ]);

        \App\Models\Product::create([
            'sku' => 'ELE-LM-001',
            'name' => 'Logitech Wireless Mouse',
            'category_id' => $electronics->id,
            'barcode' => '097855146052',
            'purchase_price' => 650.00,
            'sales_price' => 899.00,
            'stock_quantity' => 12.00,
            'min_stock_level' => 5,
            'gst_rate' => 18.00,
        ]);

        // Seed Customers
        \App\Models\Customer::create([
            'company_name' => 'Apex Distributors',
            'contact_person' => 'Rahul Sharma',
            'phone' => '9876543210',
            'email' => 'rahul@apex.com',
            'gstin' => '27AAAAA1111A1Z1',
            'credit_limit' => 100000.00,
            'credit_days' => 30,
            'outstanding_balance' => 45280.00,
        ]);

        \App\Models\Customer::create([
            'company_name' => 'Metro Traders',
            'contact_person' => 'Sanjay Gupta',
            'phone' => '9812345678',
            'email' => 'sanjay@metro.com',
            'gstin' => '27BBBBB2222B2Z2',
            'credit_limit' => 250000.00,
            'credit_days' => 45,
            'outstanding_balance' => 98450.00,
        ]);

        \App\Models\Customer::create([
            'company_name' => 'Vijay & Sons',
            'contact_person' => 'Vijay Patel',
            'phone' => '9988776655',
            'email' => 'vijay@patel.com',
            'gstin' => '27CCCCC3333C3Z3',
            'credit_limit' => 50000.00,
            'credit_days' => 15,
            'outstanding_balance' => 0.00,
        ]);
    }
}
