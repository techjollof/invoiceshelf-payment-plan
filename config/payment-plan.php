<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Payment Plan Module Configuration
    |--------------------------------------------------------------------------
    */

    'schedule_frequencies' => [
        'weekly' => 'Weekly',
        'biweekly' => 'Bi-weekly',
        'monthly' => 'Monthly',
        'quarterly' => 'Quarterly',
    ],

    'interest_types' => [
        'none' => 'None',
        'percentage' => 'Percentage',
        'fixed' => 'Fixed Amount',
    ],

    'statuses' => [
        'draft' => 'Draft',
        'active' => 'Active',
        'completed' => 'Completed',
        'cancelled' => 'Cancelled',
    ],

    'schedule_types' => [
        'automatic' => 'Automatic',
        'manual' => 'Manual',
    ],

    'max_installments' => 1000,
    'max_interest_rate' => 10000, // 100% in basis points
];
