const view = {
  tag: "kazoku-view-controls",
  event: "kazoku-viewchange",
  button: "Auto-turn",
  result: () => {
    const turn = document.getElementById("scene").style.transform.match(/rotateY\((-?[\d.]+)deg\)/);
    return turn && Number(turn[1]) !== 0;
  },
};
const theme = {
  tag: "kazoku-theme-switch",
  event: "kazoku-themechange",
  button: "Dark",
  result: () => document.documentElement.dataset.theme === "dark",
};
const language = {
  tag: "kazoku-language-picker",
  event: "kazoku-languagechange",
  button: "日本語",
  result: () => document.documentElement.lang === "ja",
};
export const pages = {
  "cdn-jsdelivr.html": view,
  "cdn-unpkg.html": view,
  "plain.html": view,
  "import-map.html": theme,
  "register.html": { ...theme, tag: "site-theme" },
  "csp.html": view,
  "iframe.html": async (page) => {
    const frame = page.frameLocator("iframe");
    await frame.locator("demo-badge:defined").getByRole("img").waitFor();
    await frame.locator("kazoku-page-credits:defined").waitFor();
  },
  "getting-started": view,
  language,
  vite: view,
  webpack: view,
  react: view,
  vue: view,
  svelte: view,
  angular: view,
  typescript: view,
};
