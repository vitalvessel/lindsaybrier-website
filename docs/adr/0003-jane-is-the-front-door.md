# 0003 Jane is the front door; the free call is optional

Status: accepted 2026-11-13. Supersedes 0001 (call-first booking, in the October site).

## Context
In October, every booking went through a free Cal.com "Alignment call" first. That gate added a step before anyone could book.

## Decision
"Book Your First Visit" opens Jane online booking (`facts.booking.url`) in a new tab, and new clients can book without approval. The Cal.com call is optional. It shows as a small text link only when `facts.call.calHandle` is set, and no page promises a call in its copy.

## Consequences
- Jane's online booking must accept new clients.
- Call-first wording stays off every page, including the terms and privacy pages.
- The first-visit page treats the paid first visit as the starting point.
