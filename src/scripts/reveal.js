// Scroll reveals (PRD amendments §E). Markup opts in with data-reveal:
//   "words": the heading's words rise in one by one
//   "ink":   art draws in with a left-to-right wipe
//   "fade":  a 12px rise and fade
// Everything shows immediately under prefers-reduced-motion or without IntersectionObserver.
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const targets = [...document.querySelectorAll("[data-reveal]")];

function splitWords(el) {
	if (el.dataset.split) return;
	el.dataset.split = "1";
	const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
	const nodes = [];
	while (walker.nextNode()) nodes.push(walker.currentNode);
	let i = 0;
	for (const node of nodes) {
		const parts = node.textContent.split(/(\s+)/);
		const frag = document.createDocumentFragment();
		for (const part of parts) {
			if (!part) continue;
			if (/^\s+$/.test(part)) {
				frag.append(part);
				continue;
			}
			const span = document.createElement("span");
			span.className = "w";
			span.style.setProperty("--i", String(i++));
			span.textContent = part;
			frag.append(span);
		}
		node.replaceWith(frag);
	}
}

if (reduce || !("IntersectionObserver" in window)) {
	for (const el of targets) el.classList.add("is-in");
} else {
	document.documentElement.classList.add("js-reveal");
	for (const el of targets) if (el.dataset.reveal === "words") splitWords(el);
	const io = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				entry.target.classList.add("is-in");
				io.unobserve(entry.target);
			}
		},
		{ rootMargin: "0px 0px -10% 0px", threshold: 0.15 },
	);
	for (const el of targets) io.observe(el);
}
