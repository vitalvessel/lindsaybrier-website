# 0007 The letter reads inline, and the P.S. can be answered

Status: accepted 2026-12-10. Replaces the five-card overlay from PRD section 7 / amendment D.

## Decision
- The letter sits on the homepage as a folded sheet with "Keep reading". Opening the envelope unfolds it. Every visitor gets the letter by scrolling, so the overlay isn't ported. The five-card layout still exists on the design canvas, for print or social posts.
- The P.S. asks "What makes you feel alive?" The answer, a first name and an email address go to `api/reply.js`, which emails them to Lindsay through Resend with `reply_to` set to the visitor. Nothing is stored.
- Environment variables:
  - `RESEND_API_KEY` is a sensitive secret. It's set only in the Vercel dashboard and never goes in the repo or a chat.
  - `REPLY_TO_INBOX` and `REPLY_FROM` are also set in Vercel.
  - `PUBLIC_REPLY_ENDPOINT=/api/reply` turns the form on. With it unset, the form and its privacy section are hidden.
- Resend sends from the verified `send.lindsaybrier.com` subdomain records. The root MX (Outlook) is untouched.

## Consequences
The P.S. promises "I read every reply myself," so Lindsay answers within a couple of days. If she can't keep that up, unset `PUBLIC_REPLY_ENDPOINT`.
