// Runs before first paint: applies the visitor's saved light or dark choice. With no saved choice the
// device setting decides (tokens.css). Kept as a file because the CSP allows no inline scripts.
try {
	var saved = localStorage.getItem("lb-theme");
	if (saved === "light" || saved === "dark") document.documentElement.setAttribute("data-theme", saved);
} catch (e) {}
