<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Customer extends Model
{
    protected $fillable = [
        'company_name', 'contact_person', 'phone', 'email', 'gstin', 
        'credit_limit', 'credit_days', 'outstanding_balance'
    ];

    public function salesInvoices()
    {
        return $this->hasMany(SalesInvoice::class);
    }
}
