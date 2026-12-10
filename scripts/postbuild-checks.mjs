// Post-build checks (BUILD-SPEC §13). Runs after `astro build` as part of `npm run build`.
// Errors fail the build. Release gates fail production builds (VERCEL_ENV=production, or LB_RELEASE=1
// locally) and only warn on preview and local builds, so work in progress can still be previewed.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { load } from "js-yaml";
import { DIST, ROOT } from "./paths.mjs";

const RELEASE = process.env.VERCEL_ENV === "production" || process.env.LB_RELEASE === "1";

const errors = [];
const warnings = [];
const fail = (message) => errors.push(message);
const warn = (message) => warnings.push(message);
const gate = (message) => (RELEASE ? fail : warn)(`release gate: ${message}`);

const walk = (dir) =>
	readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
		entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
	);
const rel = (file) => relative(DIST, file).replaceAll("\\", "/");

if (!existsSync(DIST)) {
	console.error(`postbuild-checks: ${DIST} is missing. Run astro build first.`);
	process.exit(1);
}
const files = walk(DIST);
const pages = files.filter((file) => file.endsWith(".html")).map((file) => ({ file: rel(file), html: readFileSync(file, "utf8") }));

const decode = (text) =>
	text
		.replace(/&nbsp;/g, " ")
		.replace(/&quot;/g, '"')
		.replace(/&#39;|&#x27;/g, "'")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&amp;/g, "&");

// What a visitor reads: page text plus the title, meta description and alt text
function visibleText(html) {
	const extras = [
		...html.matchAll(/<meta[^>]*name="description"[^>]*content="([^"]*)"/g),
		...html.matchAll(/\salt="([^"]*)"/g),
	].map((match) => match[1]);
	const body = html
		.replace(/<script\b[\s\S]*?<\/script>/gi, " ")
		.replace(/<style\b[\s\S]*?<\/style>/gi, " ")
		.replace(/<!--[\s\S]*?-->/g, " ")
		.replace(/<[^>]+>/g, " ");
	return decode([body, ...extras].join(" ")).replace(/\s+/g, " ");
}
const lines = (text, pattern) => [...new Set([...text.matchAll(pattern)].map((match) => match[0]))];

// 1. Inline scripts: every executable inline script must be allowed by its hash in vercel.json's CSP
const vercel = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8"));
const csp = vercel.headers.flatMap((rule) => rule.headers).find((header) => header.key === "Content-Security-Policy")?.value ?? "";
const allowedHashes = new Set([...csp.matchAll(/'(sha256-[A-Za-z0-9+/=]+)'/g)].map((match) => match[1]));
const inlineHashes = new Map();
for (const { file, html } of pages) {
	for (const [, attrs, content] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
		if (/\bsrc\s*=/.test(attrs) || /type\s*=\s*"?application\/(ld\+)?json/i.test(attrs) || !content.trim()) continue;
		const hash = `sha256-${createHash("sha256").update(content, "utf8").digest("base64")}`;
		if (!inlineHashes.has(hash)) inlineHashes.set(hash, file);
	}
}
for (const [hash, file] of inlineHashes) {
	console.log(`inline script '${hash}' (first seen in ${file})`);
	if (!allowedHashes.has(hash)) fail(`an inline script in ${file} isn't allowed by the CSP. Add '${hash}' to script-src in vercel.json`);
}

// 2. The old water-coded Cal.com handle: nothing built may still carry it
for (const file of files.filter((f) => /\.(html|js|css|xml|json|txt)$/.test(f))) {
	if (readFileSync(file, "utf8").includes("hydratedchiro")) gate(`${rel(file)} still contains the old Cal.com handle "hydratedchiro"`);
}

// 3. Facts that must be set before launch
const facts = load(readFileSync(join(ROOT, "src/data/facts.yaml"), "utf8")).find((entry) => entry.id === "practice");
for (const [label, value] of [
	["jane.membersUrl (T04)", facts?.jane?.membersUrl],
	["cancellation (T04)", facts?.cancellation],
]) {
	if (!value) gate(`facts.yaml ${label} is empty`);
}
// The cohort application form is optional at launch (Dec 10): the Women page works without it
if (!facts?.cohortForm?.calLink) warn("facts.yaml cohortForm.calLink (T03) is empty: the Women page shows no application form");

// 4-7. Copy checks on what visitors read
const BANNED = [
	"client", "clients", "consultation", "initial consultation", "fit call",
	"removes", "restores", "unlocks", "interference", "subluxation", "regulates", "resets",
	"calm your nervous system", "chiropractic neurologist", "functional neurology", "chiropractic physician",
	"live your best life", "unlock your potential", "journey to wellness", "root cause", "thrive",
	"vibrant health", "optimize your vitality", "prenatal care", "Webster",
];
const ALLOW = {}; // e.g. { "privacy.html": ["client"] } for a quoted source title
const AI_ISMS = [
	/\bisn['’]t about\b/gi, /\bnot just\b/gi, /\bmore than just\b/gi, /\bnot instead of\b/gi,
	/\bisn['’]t [^.!?]{1,40}, it['’]s\b/gi, /\bnot [^.!?,]{1,30}, but\b/gi,
	/\b(elevate|unlock|empower|journey|seamless(ly)?|holistic|transform(ative)?|navigate|thrive|vibrant|game-changer|deep dive)\b/gi,
	/(^|[.!?]\s+)(Whether you['’]re|Imagine)\b/g,
	/\b(simply|truly|really|just)\b/gi,
	/ — /g,
];
const PLACEHOLDERS = /\[year\]|\bTODO\b|\bTBD\b|lorem ipsum|\{\{|\}\}|\bundefined\b|\bnull\b|\bNaN\b/gi;
const NOINDEX_FILES = ["book.html", "start.html", "members.html", "404.html"];

for (const { file, html } of pages) {
	// "Holistic Chiropractor" is the approved descriptor in the lockup (Nov 13); the AI-ism scan skips that phrase only
	const text = visibleText(html).replace(/Holistic Chiropractor/g, "");
	const allowed = new Set((ALLOW[file] ?? []).map((word) => word.toLowerCase()));

	// 4. Entity and place
	if (/Vital Vessel/i.test(text) && !["privacy.html", "terms.html"].includes(file)) fail(`${file} names Vital Vessel outside the legal pages`);
	if (/\bYork\b/.test(text)) fail(`${file} mentions York`);
	if (/chiropractic physician/i.test(text)) fail(`${file} uses "Chiropractic Physician"`);
	if (/"@type"\s*:\s*"Physician"/.test(html)) fail(`${file} has a Physician type in its JSON-LD`);

	// 11. JSON-LD parses and never uses what §14 rules out
	for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
		try {
			const text = JSON.stringify(JSON.parse(json));
			const ruledOut = text.match(/"(address|telephone|medicalSpecialty|areaServed|legalName)":|"@type":"(FAQPage|Review|AggregateRating)"/g);
			for (const hit of new Set(ruledOut ?? [])) fail(`${file} JSON-LD uses ${hit}`);
		} catch {
			fail(`${file} has JSON-LD that doesn't parse`);
		}
	}

	// 5. Banned claims words
	for (const word of BANNED) {
		if (allowed.has(word.toLowerCase())) continue;
		if (new RegExp(`\\b${word.replace(/ /g, "\\s+")}\\b`, "i").test(text)) fail(`${file} uses the banned word or phrase "${word}"`);
	}

	// 6. AI-isms: review each one in the claims screen (T22)
	for (const pattern of AI_ISMS) {
		for (const hit of lines(text, pattern)) warn(`${file}: possible AI-ism "${hit.trim()}"`);
	}

	// 7. Placeholders
	for (const hit of lines(text, PLACEHOLDERS)) gate(`${file} shows a placeholder "${hit}"`);

	// 12. Words run together. Astro drops a line break that sits between a word and a link or an inserted value,
	// so "in\n{facts.previously}" renders as "inSt. Thomas". Keep such pairs on one line in the source.
	for (const hit of lines(html, /[A-Za-z0-9’'·]<(a|strong|em|time)\b|<\/(a|strong|em|time)>[A-Za-z0-9·]/g)) fail(`${file} runs a word into a tag: "${hit}"`);
	for (const hit of lines(text, /\b\d+[a-z]{2,}\b|\b[a-z]{2,}\d+\b|\b[a-z]+[A-Z][A-Za-z]*\b|[A-Za-z]\$\d+/g)) fail(`${file} runs two words together: "${hit}"`);

	// 8. Page basics
	const h1s = (html.match(/<h1[\s>]/g) ?? []).length;
	if (h1s !== 1) fail(`${file} has ${h1s} <h1> elements (needs exactly one)`);
	if (!/<title>[^<]+<\/title>/.test(html)) fail(`${file} has no <title>`);
	if (!/<meta[^>]*name="description"[^>]*content="[^"]+"/.test(html)) fail(`${file} has no meta description`);
	const noindex = /<meta[^>]*name="robots"[^>]*content="[^"]*noindex/.test(html);
	if (NOINDEX_FILES.includes(file) && !noindex) fail(`${file} must carry noindex`);
	const canonical = html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"/)?.[1];
	const cleanUrl = `https://lindsaybrier.com/${file.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "")}`;
	if (!noindex && !canonical) fail(`${file} is indexable but has no canonical link`);
	if (canonical && canonical !== cleanUrl) fail(`${file} has canonical ${canonical}; expected ${cleanUrl}`);

	// 9. Every page except /members and the 404 page has a booking button (Jane, [data-book]) in <main>
	if (!["members.html", "404.html"].includes(file)) {
		const main = html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? "";
		if (!main.includes("data-book")) gate(`${file} has no booking button ([data-book]) inside <main>`);
	}
}

// The nav links to Field Notes, so the index must list at least one approved note
const notesIndex = pages.find((page) => page.file === "field-notes.html");
if (notesIndex && !notesIndex.html.includes('class="note-card"')) gate("field-notes.html lists no approved Field Notes");

// 8 (cont.). The sitemap lists only indexable pages
const pageFor = (path) => (path === "/" ? "index.html" : `${path.replace(/^\//, "")}.html`);
for (const file of files.filter((f) => /sitemap-\d+\.xml$/.test(f))) {
	for (const [, loc] of readFileSync(file, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)) {
		const target = pageFor(new URL(loc).pathname);
		const page = pages.find((p) => p.file === target);
		if (!page) fail(`the sitemap lists ${loc}, but dist/${target} doesn't exist`);
		else if (/<meta[^>]*name="robots"[^>]*content="[^"]*noindex/.test(page.html)) fail(`the sitemap lists ${loc}, which is noindex`);
	}
}

// 10. Prices are re-checked against Jane before every deploy
for (const p of facts?.prices ?? []) {
	const checked = new Date(p.checked).toISOString().slice(0, 10);
	warn(`price "${p.id}" (${p.minutes ?? "?"} min, $${p.usd}) was last checked against Jane on ${checked}`);
}

console.log(`\npostbuild-checks: ${pages.length} pages · ${RELEASE ? "release build: gates are errors" : "preview/local build: gates are warnings"}`);
for (const message of warnings) console.log(`  warning  ${message}`);
for (const message of errors) console.log(`  ERROR    ${message}`);
console.log(`${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length ? 1 : 0);
