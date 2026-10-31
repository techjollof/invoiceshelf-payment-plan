<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Infrastructure\Host;

use App\Domains\Receivables\Models\PaymentAllocation;
use DateTimeInterface;
use Modules\PaymentPlan\Contracts\Host\PaymentReader;

final class PaymentReaderAdapter implements PaymentReader
{
    public function getAllocationsByInvoiceIds(int $companyId, array $invoiceIds): array
    {
        $ids = array_values(array_unique(array_filter(
            array_map('intval', $invoiceIds),
            static fn (int $id): bool => $id > 0,
        )));

        if ($ids === []) {
            return [];
        }

        $rows = PaymentAllocation::query()
            ->with([
                'payment:id,company_id,payment_number,payment_date,created_at,creator_id',
                'payment.creator:id,name',
                'invoice:id,company_id',
            ])
            ->whereIn('invoice_id', $ids)
            ->whereHas('payment', fn ($query) => $query->where('company_id', $companyId))
            ->whereHas('invoice', fn ($query) => $query->where('company_id', $companyId))
            ->orderBy('id')
            ->get()
            ->map(function (PaymentAllocation $allocation): array {
                $payment = $allocation->payment;

                return [
                    'allocation_id' => (int) $allocation->id,
                    'invoice_id' => (int) $allocation->invoice_id,
                    'payment_id' => (int) $allocation->payment_id,
                    'payment_number' => $payment?->payment_number,
                    'amount' => (int) $allocation->amount,
                    'payment_date' => $this->formatDate($payment?->payment_date),
                    'recorded_at' => $this->formatDateTime($payment?->created_at),
                    'creator_id' => $payment?->creator_id === null
                        ? null
                        : (int) $payment->creator_id,
                    'creator_name' => $payment?->creator?->name,
                ];
            });

        return $rows
            ->sort(function (array $left, array $right): int {
                $dateComparison = strcmp(
                    (string) ($left['payment_date'] ?? ''),
                    (string) ($right['payment_date'] ?? ''),
                );

                return $dateComparison !== 0
                    ? $dateComparison
                    : $left['allocation_id'] <=> $right['allocation_id'];
            })
            ->groupBy('invoice_id')
            ->map(fn ($rows): array => $rows->values()->all())
            ->all();
    }

    private function formatDate(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        return $value instanceof DateTimeInterface
            ? $value->format('Y-m-d')
            : substr((string) $value, 0, 10);
    }

    private function formatDateTime(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        return $value instanceof DateTimeInterface
            ? $value->format(DateTimeInterface::ATOM)
            : (string) $value;
    }
}
