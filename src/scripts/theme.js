// The header's sun and moon button. It flips between the light and dark versions and remembers the choice.
const root = document.documentElement;
const prefersDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;
const current = () => root.getAttribute("data-theme") || (prefersDark() ? "dark" : "light");
const sync = () => {
	const theme = current();
	for (const button of document.querySelectorAll("[data-theme-toggle]")) {
		button.setAttribute("aria-label", theme === "dark" ? "Switch to the light version" : "Switch to the dark version");
	}
};
for (const button of document.querySelectorAll("[data-theme-toggle]")) {
	button.addEventListener("click", () => {
		const next = current() === "dark" ? "light" : "dark";
		root.setAttribute("data-theme", next);
		try {
			localStorage.setItem("lb-theme", next);
		} catch {}
		sync();
	});
}
sync();
