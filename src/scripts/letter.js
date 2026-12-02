// Letter overlay. Triggers are any [data-letter-open]; without JavaScript they are links to /letter.
const dialog = document.getElementById("letter");
if (dialog instanceof HTMLDialogElement) {
	const track = dialog.querySelector("[data-letter-track]");
	const cards = [...dialog.querySelectorAll("[data-letter-card]")];
	const status = dialog.querySelector("[data-letter-status]");
	const prev = dialog.querySelector("[data-letter-prev]");
	const next = dialog.querySelector("[data-letter-next]");
	let current = 0;

	const go = (index) => {
		current = Math.max(0, Math.min(cards.length - 1, index));
		cards[current].scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", inline: "center", block: "nearest" });
	};
	const sync = (index) => {
		current = index;
		cards.forEach((card, i) => card.classList.toggle("is-current", i === index));
		if (status) status.textContent = `${index + 1} of ${cards.length}`;
		if (prev instanceof HTMLButtonElement) prev.disabled = index === 0;
		if (next instanceof HTMLButtonElement) next.disabled = index === cards.length - 1;
	};

	const io = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) if (entry.isIntersecting) sync(cards.indexOf(entry.target));
		},
		{ root: track, threshold: 0.6 },
	);
	cards.forEach((card) => io.observe(card));

	for (const trigger of document.querySelectorAll("[data-letter-open]")) {
		trigger.addEventListener("click", (event) => {
			event.preventDefault();
			document.documentElement.classList.add("letter-open");
			dialog.showModal();
			sync(0);
			cards[0].scrollIntoView({ behavior: "auto", inline: "center", block: "nearest" });
		});
	}
	dialog.querySelector("[data-letter-close]")?.addEventListener("click", () => dialog.close());
	dialog.addEventListener("close", () => document.documentElement.classList.remove("letter-open"));
	dialog.addEventListener("click", (event) => {
		if (event.target === dialog) dialog.close();
	});
	prev?.addEventListener("click", () => go(current - 1));
	next?.addEventListener("click", () => go(current + 1));
	dialog.addEventListener("keydown", (event) => {
		if (event.key === "ArrowRight") go(current + 1);
		if (event.key === "ArrowLeft") go(current - 1);
	});
}
