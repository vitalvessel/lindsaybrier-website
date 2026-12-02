// Sticky booking bar (blueprint §12). It shows only while no other booking button is on screen, so each screen
// keeps one primary action. Without JavaScript it stays hidden; every page has its own booking buttons.
const bar = document.querySelector("[data-sticky-book]");
if (bar instanceof HTMLElement) {
	const others = [...document.querySelectorAll("[data-book]")].filter((button) => !bar.contains(button));
	const visible = new Set();
	const observer = new IntersectionObserver((entries) => {
		for (const entry of entries) {
			if (entry.isIntersecting) visible.add(entry.target);
			else visible.delete(entry.target);
		}
		bar.hidden = visible.size > 0;
	});
	for (const button of others) observer.observe(button);
	if (others.length === 0) bar.hidden = false;
}
