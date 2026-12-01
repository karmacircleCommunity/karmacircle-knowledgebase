---
title: Payment data
description: Fields and statuses of the payment_orders table, which records every support payment order.
sidebar:
  order: 2
---

The `payment_orders` table holds one row for each Razorpay order created for an organization's Support button.
The definition is in the API's order model file.

## What people can do

This page is a reference.
It is for readers and tools that need exact column names, types and statuses.

## How it works

```mermaid
stateDiagram-v2
    [*] --> created: order made
    created --> paid: signature matches
    created --> failed: signature mismatch
    paid --> paid: verify repeated
```

1. A row is inserted with status `created` when the order is made.
2. A verify call whose signature matches moves it to `paid` and stores the Razorpay payment id.
3. A verify call whose signature does not match marks an unpaid order `failed`.
4. A `paid` order is never changed back by a later verify call.

## Fields

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid | Primary key, random default |
| `organization_handle` | text | Not null. References `organizations.handle`, restrict on delete, cascade on update |
| `amount_paise` | bigint | Not null. At least 100. The amount given to Razorpay |
| `currency` | text | Not null, default `INR` |
| `razorpay_order_id` | text | Not null, unique |
| `razorpay_payment_id` | text | Empty until paid |
| `status` | text | `created` (default), `paid` or `failed` |
| `supporter_name` | text | Optional, up to 120 characters when saved |
| `supporter_email` | text | Optional |
| `is_demo` | boolean | Default false. Marks sample rows, which are totalled apart from verified payments |
| `created_at` | timestamptz | Default now |
| `updated_at` | timestamptz | Default now, refreshed on update |

Index on (`organization_handle`, `status`, `created_at` descending).
Check constraints: `amount_paise >= 100`, and `status` is one of the three values.

## Statuses

| Status | Meaning |
| --- | --- |
| `created` | The order exists at Razorpay and here. No verified payment yet. |
| `paid` | A matching signature was received. The amount has been added to the organization's `raised_via_platform_paise`. |
| `failed` | A signature check did not match. |

## Rules and limits

- Money is stored in paise, so no rounding happens until display.
- `razorpay_order_id` is unique, and a payment is looked up by order id together with the organization handle.
- `restrict` on the handle means an organization with payment rows cannot be deleted by cascade.
- The owner dashboard counts only `paid` rows.

## Where it lives

| Piece | Where |
| --- | --- |
| Table definition | [`order.model.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/payments/order.model.ts) |
| Logic | [`payment.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/payments/payment.service.ts) |
| Table | `payment_orders` |

## Related

- [Supporting an organization](/payments/supporting-an-organization/)
- [Organization data](/organizations/organization-data/)
