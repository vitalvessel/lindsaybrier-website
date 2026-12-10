# lindsaybrier.com: context for anyone editing this site

Read this before changing copy or adding pages. Decisions are recorded in `docs/adr/`.

## Glossary
- **Practice member**: a person Lindsay sees. Never "client" or "patient" in public copy.
- **First visit**: the paid first appointment, booked directly in Jane. It's the front door (ADR 0003).
- **Alignment call**: an optional free 15-minute video call. It appears only as a small link when `facts.call.calHandle` is set.
- **The letter**: Lindsay's letter on the homepage, in her own first-person voice, opened from the sealed envelope. Text in `src/data/letter.yaml`. The P.S. can be answered (ADR 0007).
- **Holistic chiropractor**: the public descriptor. "Vitalistic" stays in internal docs and on the philosophy page as her belief.
- **North Atlanta**: the area Lindsay covers. She sees people in Woodstock, Roswell, Milton, Sandy Springs and the Perimeter area (`facts.cities`). There's no public address, and the address comes with a booked visit.
- **Field Notes**: short articles in `src/content/field-notes/`. Each one goes live only when it has an `approved` date.
- **Vital Vessel LLC**: the company Lindsay practices through. It's named only on the privacy and terms pages.

## Guardrails (the release build checks most of these)
- Write "Lindsay Brier, D.C." wherever she is named.
- Name cities only. Never name or describe a host practice, never give an address, and never claim one area is nearer than another.
- Promise no outcomes, and don't name conditions in family or pregnancy content.
- Never add a certification she doesn't hold. Her training "draws on" NetworkSpinal, MLS, BGI and Pneuma.
- No prepaid packages and no guarantees. Care is paid per visit.
- Don't use these words: client, consultation, fit call, removes, restores, unlocks, interference, subluxation, regulates, resets.
- Georgia Rule 100-7-.03(1): nothing of value is given for referrals. Free or discounted services must follow Rule 100-4-.01.
- No water-business content.
- DNS: only the A and CNAME records for the website change at GoDaddy. The MX and TXT records serve doctor@lindsaybrier.com (Microsoft 365) and stay as they are.
