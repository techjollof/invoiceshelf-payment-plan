<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Infrastructure\Host;

use App\Domains\Contacts\Models\Customer;
use InvoiceShelf\Modules\Contracts\Host\CompanyDataReader;
use Modules\PaymentPlan\Contracts\Host\CustomerReader;

final class CustomerReaderAdapter implements CustomerReader
{
    public function __construct(private readonly CompanyDataReader $companyData) {}

    public function getCustomer(int $companyId, int $customerId): ?array
    {
        $customer = $this->companyData->findCustomer($companyId, $customerId);

        if ($customer === null) {
            return null;
        }

        return [
            'id' => (int) $customer['id'],
            'company_id' => $companyId,
            'name' => (string) $customer['name'],
            'contact_name' => $customer['contact_name'] ?? null,
            'company_name' => $customer['company_name'] ?? null,
            'currency_id' => (int) $customer['currency_id'],
        ];
    }

    public function getCustomersByIds(int $companyId, array $customerIds): array
    {
        if ($customerIds === []) {
            return [];
        }

        return Customer::query()
            ->where('company_id', $companyId)
            ->whereIn('id', array_values(array_unique(array_map('intval', $customerIds))))
            ->get()
            ->mapWithKeys(fn (Customer $customer): array => [(int) $customer->id => $this->serialize($customer)])
            ->all();
    }

    public function searchCustomerIds(int $companyId, string $query): array
    {
        $terms = array_values(array_filter(preg_split('/\s+/', trim($query)) ?: []));

        if ($terms === []) {
            return [];
        }

        $matchingIds = null;

        foreach ($terms as $term) {
            $termIds = array_map(
                static fn (array $customer): int => (int) $customer['id'],
                $this->companyData->searchCustomers($companyId, $term, 1000),
            );
            $matchingIds = $matchingIds === null
                ? $termIds
                : array_values(array_intersect($matchingIds, $termIds));

            if ($matchingIds === []) {
                return [];
            }
        }

        return $matchingIds ?? [];
    }
}
