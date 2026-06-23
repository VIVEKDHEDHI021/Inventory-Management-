<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
        'sku', 'name', 'category_id', 'barcode', 'purchase_price', 
        'sales_price', 'stock_quantity', 'min_stock_level', 'gst_rate', 'image_path'
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }
}
