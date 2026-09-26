<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Infrastructure\Host;

use App\Domains\Accounts\Models\Company;
use App\Domains\Accounts\Models\User;
use App\Domains\Contacts\Models\Customer;
use Modules\PaymentPlan\Contracts\Host\NotificationRecipientReader;

final class NotificationRecipientReaderAdapter implements NotificationRecipientReader
{
    public function customer(int $companyId, int $customerId): ?array
    {
        $customer = Customer::query()
            ->where('company_id', $companyId)
            ->whereKey($customerId)
            ->first(['id', 'name', 'email']);

        return $customer === null ? null : [
            'id' => (int) $customer->id,
            'type' => Customer::class,
            'name' => (string) $customer->name,
            'email' => $customer->email,
        ];
    }

    public function companyUsers(int $companyId): array
    {
        $company = Company::query()
            ->with('users:id,name,email')
            ->find($companyId);

        if ($company === null) {
            return [];
        }

        return $company->users
            ->map(fn ($user): array => [
                'id' => (int) $user->id,
                'type' => $user::class,
                'name' => (string) $user->name,
                'email' => $user->email,
            ])
            ->values()
            ->all();
    }

    public function notifiable(int $companyId, array $recipient): ?object
    {
        $type = $recipient['type'] ?? null;
        $id = (int) ($recipient['id'] ?? 0);

        if ($id < 1) {
            return null;
        }

        if ($type === Customer::class) {
            return Customer::query()
                ->where('company_id', $companyId)
                ->whereKey($id)
                ->first();
        }

        if ($type === User::class) {
            return User::query()
                ->whereKey($id)
                ->whereHas('companies', fn ($query) => $query->where('companies.id', $companyId))
                ->first();
        }

        return null;
    }
}
