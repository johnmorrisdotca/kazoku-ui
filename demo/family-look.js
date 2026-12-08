import "./dist/menu/define.js";
import "./dist/theme-switch/define.js";
import "./dist/language-picker/define.js";

// The package's own setting inside the Menu: the page wires it, the header only holds the row.
for (const group of document.querySelectorAll(".sample-cloths")) {
  group.addEventListener("click", (event) => {
    const picked = event.target.closest("button");
    if (picked === null) return;
    for (const button of group.querySelectorAll("button")) button.setAttribute("aria-pressed", String(button === picked));
  });
}
document.documentElement.dataset.ready = "true";
