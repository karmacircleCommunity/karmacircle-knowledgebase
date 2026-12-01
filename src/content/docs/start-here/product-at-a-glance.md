---
title: Product at a glance
description: Who uses KarmaCircle, what each kind of account can do, and how the main features fit together.
sidebar:
  order: 2
---

KarmaCircle has two kinds of accounts: people (individual accounts) and organizations.
Anyone can browse organizations and events without an account.

## Who can do what

| Action | Visitor | Individual | Organization |
| --- | --- | --- | --- |
| Browse organizations and events | Yes | Yes | Yes |
| Follow an organization | No | Yes | Yes (not their own) |
| Join, request to join or waitlist for an event | No | Yes | Yes (not their own) |
| Support an organization with a payment | Yes, where support is on | Yes | Yes |
| Set up and publish an organization profile | No | No | Yes |
| Create, publish, edit and cancel events | No | No | Yes |
| Manage attendees, approvals and invitations | No | No | Yes, for their own events |
| See the organization dashboard | No | No | Yes |

## How the pieces fit

```mermaid
flowchart TD
  SU[Sign up] -->|individual| PR[Profile]
  SU -->|organization| ORG[Organization draft]
  ORG -->|finish setup| LIVE[Live profile]
  LIVE --> EV[Host events]
  LIVE --> DASH[Dashboard]
  PR --> JOIN[Join events]
  PR --> FOL[Follow organizations]
  PR --> SUP[Support organizations]
  EV --> JOIN
  JOIN --> MAIL[Email updates]
```

## Main areas

- [Accounts](/accounts/overview/): sign-up, sign-in, Google sign-in, password reset and profiles.
- [Organizations](/organizations/overview/): profile setup, the public directory, follows and analytics.
- [Events](/events/overview/): creating and publishing events, joining them, access rules, organizer tools and emails.
- [Payments](/payments/supporting-an-organization/): supporting an organization through Razorpay.
- [Web app](/web-app/pages-and-routes/): every page and how the app behaves.
- [Platform](/platform/architecture/): how the system is built and deployed.
