// Navigation behavior (BUILD-SPEC §16). The mobile menu is a native modal <dialog>, which brings the focus trap,
// Esc to close and focus return. Its buttons use command/commandfor; this adds the same for browsers without them.
if (!("command" in HTMLButtonElement.prototype)) {
	for (const button of document.querySelectorAll("button[commandfor]")) {
		button.addEventListener("click", () => {
			const dialog = document.getElementById(button.getAttribute("commandfor") ?? "");
			if (!(dialog instanceof HTMLDialogElement)) return;
			if (button.getAttribute("command") === "show-modal") dialog.showModal();
			if (button.getAttribute("command") === "close") dialog.close();
		});
	}
}

// A booking button inside the menu closes it first, so the menu is closed when the visitor comes back from Jane
for (const dialog of document.querySelectorAll("dialog.menu")) {
	dialog.addEventListener("click", (event) => {
		if (event.target instanceof Element && event.target.closest("[data-book]")) dialog.close();
	});
}

// The "Who it's for" dropdown closes on Esc or a click elsewhere
const openDropdowns = () => document.querySelectorAll("details.nav__dropdown[open]");
document.addEventListener("keydown", (event) => {
	if (event.key !== "Escape") return;
	for (const dropdown of openDropdowns()) {
		dropdown.open = false;
		dropdown.querySelector("summary")?.focus();
	}
});
document.addEventListener("click", (event) => {
	for (const dropdown of openDropdowns()) {
		if (!(event.target instanceof Node) || !dropdown.contains(event.target)) dropdown.open = false;
	}
});
