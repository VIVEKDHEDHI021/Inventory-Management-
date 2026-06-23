<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('sku')->unique();
            $table->string('name');
            $table->foreignId('category_id')->constrained('categories')->onDelete('cascade');
            $table->string('barcode')->nullable()->unique();
            $table->decimal('purchase_price', 15, 2)->default(0.00);
            $table->decimal('sales_price', 15, 2)->default(0.00);
            $table->decimal('stock_quantity', 15, 2)->default(0.00);
            $table->integer('min_stock_level')->default(10);
            $table->decimal('gst_rate', 5, 2)->default(18.00);
            $table->string('image_path')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
