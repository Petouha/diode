/** Seconds as “3:05”. */
export const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

// The site that shows this screen in a frame passes its theme on.
addEventListener("message", ({ data }) => {
  if (data?.theme === "light" || data?.theme === "dark") document.documentElement.dataset.theme = data.theme;
});
// Opened on its own: the theme chosen on the site, and a way back to it.
if (window.name !== "diode-screen") {
  try {
    const theme = localStorage.getItem("diode-theme");
    if (theme) document.documentElement.dataset.theme = theme;
  } catch {}
  document.querySelector("main").insertAdjacentHTML("afterbegin", '<a class="back" href="../index.html#screens">Back to Diode</a>');
}
if (parent !== window) parent.postMessage("ready", "*");
