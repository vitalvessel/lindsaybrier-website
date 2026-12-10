// Runs before first paint: applies the visitor's saved light or dark choice. With no saved choice the
// device setting decides (tokens.css). Kept as a file because the CSP allows no inline scripts.
// A saved choice also pins the browser's color-scheme and toolbar color, so a phone in dark mode doesn't
// re-tint a page the visitor set to light (and the other way around).
(function () {
	var saved;
	try {
		saved = localStorage.getItem("lb-theme");
	} catch (e) {}
	if (saved !== "light" && saved !== "dark") return;
	var root = document.documentElement;
	root.setAttribute("data-theme", saved);
	var head = document.head;
	var scheme = head.querySelector('meta[name="color-scheme"]');
	if (scheme) scheme.setAttribute("content", "only " + saved);
	var color = saved === "dark" ? "#260525" : "#fcf3e8";
	head.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
		m.setAttribute("content", color);
		m.removeAttribute("media");
	});
})();
