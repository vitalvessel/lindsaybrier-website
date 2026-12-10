// The homepage envelope and letter (canvas, Dec 10).
// - The envelope opens on click: the seal lifts aside, the flap opens, the first card rises out of the pocket.
// - It leans a few degrees toward a mouse pointer (never on touch, never with reduced motion).
// - The letter below shows its opening; "Keep reading", "Read the Letter" and opening the envelope unfold the rest.
const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const env = document.querySelector("[data-env]");
const tilt = document.querySelector("[data-env-tilt]");
const toggle = document.querySelector("[data-env-toggle]");
const card = document.querySelector("[data-env-card]");
const sheet = document.querySelector("[data-sheet]");
const unfoldButton = document.querySelector("[data-unfold]");

// ---- the letter sheet ----
let sheetState = "folded"; // folded | moving | open
function finishUnfold() {
	if (!sheet) return;
	sheet.style.maxHeight = "";
	sheet.classList.remove("is-folded", "is-unfolding");
	sheetState = "open";
	for (const el of sheet.querySelectorAll("[data-fold-tab]")) el.removeAttribute("tabindex");
}
function unfold(scroll) {
	if (scroll) document.getElementById("letter")?.scrollIntoView({ behavior: reduce() ? "auto" : "smooth", block: "start" });
	if (!sheet || sheetState !== "folded") return;
	unfoldButton?.setAttribute("aria-expanded", "true");
	unfoldButton?.setAttribute("hidden", "");
	if (reduce()) return finishUnfold();
	sheetState = "moving";
	sheet.style.maxHeight = `${sheet.offsetHeight}px`;
	sheet.classList.add("is-unfolding");
	requestAnimationFrame(() => requestAnimationFrame(() => (sheet.style.maxHeight = `${sheet.scrollHeight}px`)));
	sheet.addEventListener(
		"transitionend",
		(event) => {
			if (event.target === sheet && event.propertyName === "max-height") finishUnfold();
		},
		{ once: false },
	);
	// a safety net if transitionend never fires
	setTimeout(() => sheetState === "moving" && finishUnfold(), 1600);
}
if (sheet) {
	// While folded, the hidden part's controls stay out of the tab order
	for (const el of sheet.querySelectorAll("a, button, input, textarea")) {
		if (el.closest(".listen-line")) continue;
		el.setAttribute("tabindex", "-1");
		el.setAttribute("data-fold-tab", "");
	}
}
unfoldButton?.addEventListener("click", () => unfold(false));
for (const link of document.querySelectorAll("[data-letter-read]")) {
	link.addEventListener("click", (event) => {
		event.preventDefault();
		unfold(true);
	});
}

// ---- the envelope ----
let open = false;
toggle?.addEventListener("click", () => {
	open = !open;
	env?.classList.toggle("is-open", open);
	tilt?.classList.toggle("is-open", open);
	toggle.setAttribute("aria-expanded", String(open));
	toggle.setAttribute("aria-label", open ? "Close the letter" : "Open the letter");
	card?.setAttribute("aria-hidden", String(!open));
	card?.querySelector("a")?.setAttribute("tabindex", open ? "0" : "-1");
	if (open) unfold(false);
});

env?.addEventListener("pointermove", (event) => {
	if (!tilt || event.pointerType === "touch" || reduce()) return;
	const r = env.getBoundingClientRect();
	const nx = Math.max(-1, Math.min(1, ((event.clientX - r.left) / r.width - 0.5) * 2));
	const ny = Math.max(-1, Math.min(1, ((event.clientY - r.top) / r.height - 0.5) * 2));
	tilt.style.setProperty("--ry", `${(nx * 4).toFixed(2)}deg`);
	tilt.style.setProperty("--rx", `${(-ny * 3).toFixed(2)}deg`);
});
env?.addEventListener("pointerleave", () => {
	tilt?.style.setProperty("--ry", "0deg");
	tilt?.style.setProperty("--rx", "0deg");
});

// ---- Lindsay's reading ----
const listen = document.querySelector("[data-listen]");
const audio = document.querySelector("[data-listen-audio]");
if (listen instanceof HTMLButtonElement && audio instanceof HTMLAudioElement) {
	listen.addEventListener("click", () => (audio.paused ? audio.play() : audio.pause()));
	audio.addEventListener("play", () => listen.setAttribute("aria-pressed", "true"));
	audio.addEventListener("pause", () => listen.setAttribute("aria-pressed", "false"));
}

// ---- the P.S. write-back ----
const form = document.querySelector("[data-reply]");
if (form instanceof HTMLFormElement) {
	form.addEventListener("submit", async (event) => {
		event.preventDefault();
		const data = Object.fromEntries(new FormData(form));
		if (data.website) return; // a bot filled the hidden field
		const button = form.querySelector('button[type="submit"]');
		button?.setAttribute("disabled", "");
		try {
			const res = await fetch(form.action, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
			if (!res.ok) throw new Error(String(res.status));
			for (const el of form.querySelectorAll("label, .reply-row, .reply-note, button")) el.setAttribute("hidden", "");
			form.querySelector("[data-reply-thanks]")?.removeAttribute("hidden");
		} catch {
			button?.removeAttribute("disabled");
			form.querySelector(".reply-note").textContent = "That didn't send. Please try again, or email doctor@lindsaybrier.com.";
		}
	});
}
