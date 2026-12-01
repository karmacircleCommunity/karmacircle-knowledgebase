---
title: Glossary
description: The words KarmaCircle uses in its screens, code and these pages, with what each one means.
sidebar:
  order: 3
---

| Term | Meaning |
| --- | --- |
| Individual account | A person's account. Can follow organizations, join events and support organizations. |
| Organization account | An account that owns one organization profile and can host events. |
| Handle | The organization's unique address, as in `/organization/<handle>`. |
| Draft | Saved but not public. Organizations and events both start as drafts. |
| Live | An organization profile that finished setup and is public. |
| Published | An event that is public and open to join, subject to its access rules. |
| Cancelled | An event the organizer called off. It stays visible with a badge and cannot be joined or undone. |
| Event uid | The event's page address, as in `/events/<uid>`. Locked after creation. |
| Mode | How an event happens: offline (a venue), online (a meeting link) or hybrid (both). |
| Access level | Who can join an event: open, approval (organizer approves each request) or invite-only. |
| Going | Holds a place at an event. |
| Pending | Asked to join an approval event and waiting for the organizer. |
| Waitlisted | Waiting for a place because the event is full. |
| Declined | The organizer said no to this person. |
| Invite | An organizer's invitation to an email address, needed to join an invite-only event. |
| Capacity | The number of places. It is soft: organizers can approve or invite past it. |
| Support | A payment from a supporter to an organization through Razorpay. |
| Paise | The smallest unit of the Indian rupee (100 paise = 1 rupee). Payment amounts are stored in paise. |
| Job | A row in the `jobs` table that the background worker runs later, such as sending email. |
| Worker | The Go service that runs jobs: it sends queued email and rolls up analytics. |
| Rollup | The worker's daily summary of organization profile views, stored in `organization_view_daily`. |
| Outbox | The pattern of saving a job in the same database transaction as the change that caused it, so the two never disagree. |
