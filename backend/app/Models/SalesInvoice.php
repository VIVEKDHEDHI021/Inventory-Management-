<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SalesInvoice extends Model
{
    protected $fillable = [
        'invoice_number', 'customer_id', 'invoice_date', 'sub_total', 'tax_total',
        'discount_amount', 'grand_total', 'paid_amount', 'outstanding_amount', 'status'
    ];

    public function customer()
    {
        return $this->belongsTo(Customer::class);
    }

    public function items()
    {
        return $this->hasMany(SalesItem::class);
    }
}
