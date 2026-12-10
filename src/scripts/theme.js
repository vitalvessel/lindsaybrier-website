// The sun and moon button (header on desktop, menu on phones). It flips between the light and dark versions,
// remembers the choice, and pins the browser's color-scheme and toolbar color to it.
const root = document.documentElement;
const prefersDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;
const current = () => root.getAttribute("data-theme") || (prefersDark() ? "dark" : "light");
function apply(theme) {
	root.setAttribute("data-theme", theme);
	document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", `only ${theme}`);
	for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
		meta.setAttribute("content", theme === "dark" ? "#260525" : "#fcf3e8");
		meta.removeAttribute("media");
	}
	for (const button of document.querySelectorAll("[data-theme-toggle]")) {
		button.setAttribute("aria-label", theme === "dark" ? "Switch to the light version" : "Switch to the dark version");
	}
}
for (const button of document.querySelectorAll("[data-theme-toggle]")) {
	button.addEventListener("click", () => {
		const next = current() === "dark" ? "light" : "dark";
		try {
			localStorage.setItem("lb-theme", next);
		} catch {}
		apply(next);
	});
}
for (const button of document.querySelectorAll("[data-theme-toggle]")) {
	button.setAttribute("aria-label", current() === "dark" ? "Switch to the light version" : "Switch to the dark version");
}
