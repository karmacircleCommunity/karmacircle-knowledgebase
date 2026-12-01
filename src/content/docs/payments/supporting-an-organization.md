---
title: Supporting an organization
description: How a visitor pays an organization through Razorpay Checkout, and how KarmaCircle verifies the payment and counts it.
sidebar:
  order: 1
---

A visitor can support a live organization that has switched support on.
They choose an amount, pay in the Razorpay Checkout window, and KarmaCircle checks the payment before counting it.

## What people can do

- Open an organization's profile and press the Support button (or open the profile with `?support=1`).
- Pick a preset amount of 500, 1000, 2500 or 5000 rupees, or type a custom amount of 1 rupee or more.
- Optionally give a name to show on the organization's dashboard.
- Pay with whatever methods Razorpay Checkout offers.
- Signing in is not needed.

## How it works

```mermaid
sequenceDiagram
    participant V as Visitor
    participant W as Web
    participant A as API
    participant R as Razorpay
    participant D as Database
    V->>W: Choose amount
    W->>A: POST order
    A->>R: Create order
    A->>D: Save order created
    A-->>W: Order id, amount
    W->>R: Open Checkout
    V->>R: Pay
    R-->>W: Payment id, signature
    W->>A: POST verify
    A->>D: Mark paid, credit total
    A-->>W: paid, raised total
```

1. The web app calls `POST /payment/organizations/:handle/order` with `amount` in rupees and an optional `supporterName`.
2. The API loads the organization.
   It must exist and be `live` (otherwise `404`) and have support switched on (otherwise `403`).
3. The API converts rupees to **paise** (`Math.round(amount * 100)`), asks Razorpay to create an order in `INR` with automatic capture and a random receipt id, and saves a `payment_orders` row with status `created`.
4. The response carries the Razorpay order `id`, `currency`, `amount` (paise) and the organization's name.
5. The web app loads Razorpay's Checkout script once and opens Checkout with that order id, the public key id (`VITE_RAZORPAY_KEY_ID`) and the amount.
6. When the visitor pays, Checkout calls back with `razorpay_order_id`, `razorpay_payment_id` and `razorpay_signature`.
   The web app sends them to `POST /payment/organizations/:handle/verify`.
7. The API finds the order by order id and handle (`404` if there is none).
8. It computes an HMAC-SHA256 of `"<order id>|<payment id>"` with the Razorpay key secret (`RAZORPAY_KEY_SECRET`) and compares it to the signature with a timing-safe comparison.
   A mismatch answers `400` and an unpaid order is marked `failed`.
9. On a match, one database transaction sets the order to `paid`, stores the payment id, and adds the order's paise to `organizations.raised_via_platform_paise`.
   The credit happens only for the call that actually changes the status, so repeating verify cannot count an order twice.
10. The API answers `{ status: "paid", raisedViaPlatform }` with the new total in rupees.
    The web app shows a thank-you message and reloads the profile.

### Two different "raised" numbers

| Number | Where it comes from | Where it shows |
| --- | --- | --- |
| Raised via KarmaCircle | Counted by KarmaCircle: the sum of payments that passed signature verification, stored in paise as `raised_via_platform_paise`. Only the verify step changes it, never anything the browser sends. | Profile stat "Raised via KarmaCircle" (in rupees, shown when above zero), and the owner dashboard |
| Funds raised (stated) | Typed in by the organization as `funds_raised` and labelled as stated by them. | Profile stat "Funds raised (stated)" |

The two are kept separate and never added together.

### Who can receive support

An organization needs all of these:

- `status` is `live`.
- `sponsorship_enabled` is true.
- Payments are configured on the server.
  Without the Razorpay keys the API answers `503` ("Payments are not configured yet").

## Rules and limits

- `amount`: a positive number of rupees, at most 1,000,000.
  The stored amount is at least 100 paise (1 rupee).
- `supporterName`: up to 120 characters, optional.
  `supporterEmail`: a valid email, optional (the web form does not send it).
- Currency is `INR` only.
- The order route is rate limited per client address.
- Amounts are kept in paise and shown in whole rupees, rounded down.
- The owner's dashboard lists the latest paid supporters, using "Anonymous supporter" when no name was given.

## Not built yet

- Payouts to organizations
- Refunds

## Where it lives

| Piece | Where |
| --- | --- |
| Support window | [`SponsorOrganizationModal.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/organizations/components/SponsorOrganizationModal.tsx) |
| Checkout loader | [`useRazorpayCheckout.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/organizations/hooks/useRazorpayCheckout.ts) |
| API routes | `POST /payment/organizations/:handle/order`, `POST /payment/organizations/:handle/verify` ([routes](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/payments/payment.routes.ts)) |
| Service | [`payment.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/payments/payment.service.ts) (`createSponsorshipOrder`, `verifySponsorshipPayment`) |
| Request schemas | [`payment.validation.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/payments/payment.validation.ts) |
| Tables | `payment_orders`, `organizations.raised_via_platform_paise` |

## Related

- [Payment data](/payments/payment-data/)
- [Directory and public profile](/organizations/directory-and-profile/)
- [Owner dashboard](/organizations/dashboard/)
