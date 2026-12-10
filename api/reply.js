// The letter's P.S. write-back (homepage). Emails each reply to Lindsay through Resend; nothing is stored here.
// Environment (Vercel project settings):
//   RESEND_API_KEY       secret, from resend.com (never in the repo)
//   REPLY_TO_INBOX       where replies go, e.g. doctor@lindsaybrier.com
//   REPLY_FROM           a sender on the verified domain, e.g. "Lindsay's website <letters@lindsaybrier.com>"
// The page shows the form only when PUBLIC_REPLY_ENDPOINT is set (to /api/reply).

const LIMITS = { answer: 2000, name: 80, email: 200 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const recent = new Map(); // best-effort, per warm instance: at most 5 sends per IP per 10 minutes

const clean = (value, max) => String(value ?? "").replace(/\r/g, "").trim().slice(0, max);
const escape = (text) => text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export default async function handler(req, res) {
	if (req.method !== "POST") {
		res.setHeader("Allow", "POST");
		return res.status(405).json({ ok: false });
	}
	const { RESEND_API_KEY, REPLY_TO_INBOX, REPLY_FROM } = process.env;
	if (!RESEND_API_KEY || !REPLY_TO_INBOX || !REPLY_FROM) return res.status(503).json({ ok: false, error: "not configured" });

	// Only accept posts from the site itself
	const origin = req.headers.origin ?? "";
	if (origin && !/^https:\/\/((www\.)?lindsaybrier\.com|lindsaybrier-website[-a-z0-9]*\.vercel\.app)$/.test(origin)) {
		return res.status(403).json({ ok: false });
	}

	const body = typeof req.body === "string" ? safeJson(req.body) : (req.body ?? {});
	if (clean(body.website, 200)) return res.status(200).json({ ok: true }); // the hidden field: a bot filled it

	const answer = clean(body.answer, LIMITS.answer);
	const name = clean(body.name, LIMITS.name);
	const email = clean(body.email, LIMITS.email);
	if (!answer || !EMAIL.test(email)) return res.status(400).json({ ok: false, error: "missing answer or email" });

	const ip = String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim() || "unknown";
	const now = Date.now();
	const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
	if (hits.length >= 5) return res.status(429).json({ ok: false });
	recent.set(ip, [...hits, now]);

	const who = name || "Someone";
	const text = `${who} answered the P.S. on your website.\n\nWhat makes you feel alive?\n\n${answer}\n\nReply to this email to write back to ${name || "them"} (${email}).`;
	const html = `<p>${escape(who)} answered the P.S. on your website.</p><p><strong>What makes you feel alive?</strong></p><p style="white-space:pre-wrap">${escape(answer)}</p><p style="color:#6e5456">Reply to this email to write back to ${escape(name || "them")} (${escape(email)}).</p>`;

	try {
		const send = await fetch("https://api.resend.com/emails", {
			method: "POST",
			headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
			body: JSON.stringify({ from: REPLY_FROM, to: [REPLY_TO_INBOX], reply_to: email, subject: `${who} wrote back to your letter`, text, html }),
		});
		if (!send.ok) {
			console.error("resend", send.status, await send.text());
			return res.status(502).json({ ok: false });
		}
		return res.status(200).json({ ok: true });
	} catch (error) {
		console.error("resend", error);
		return res.status(502).json({ ok: false });
	}
}

function safeJson(text) {
	try {
		return JSON.parse(text);
	} catch {
		return {};
	}
}
