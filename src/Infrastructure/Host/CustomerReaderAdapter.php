<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Infrastructure\Host;

use App\Domains\Contacts\Models\Customer;
use Modules\PaymentPlan\Contracts\Host\CustomerReader;

final class CustomerReaderAdapter implements CustomerReader
{
    public function getCustomer(int $companyId, int $customerId): ?array
    {
        $customer = Customer::query()
            ->where('company_id', $companyId)
            ->whereKey($customerId)
            ->first();

        if ($customer === null) {
            return null;
        }

        return [
            'id' => (int) $customer->id,
            'company_id' => (int) $customer->company_id,
            'name' => $customer->name,
            'contact_name' => $customer->contact_name,
            'company_name' => $customer->company_name,
            'currency_id' => (int) $customer->currency_id,
        ];
    }

    public function searchCustomerIds(int $companyId, string $query): array
    {
        $terms = array_values(array_filter(preg_split('/\s+/', trim($query)) ?: []));

        if ($terms === []) {
            return [];
        }

        return Customer::query()
            ->where('company_id', $companyId)
            ->where(function ($builder) use ($terms): void {
                foreach ($terms as $term) {
                    $needle = "%{$term}%";
                    $builder->where(function ($termQuery) use ($needle): void {
                        $termQuery
                            ->where('name', 'like', $needle)
                            ->orWhere('contact_name', 'like', $needle)
                            ->orWhere('company_name', 'like', $needle);
                    });
                }
            })
            ->pluck('id')
            ->map(fn ($id): int => (int) $id)
            ->all();
    }
}
