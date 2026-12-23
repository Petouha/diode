/** Seconds as “3:05”. */
export const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

// The site that shows this screen in a frame passes its theme on.
addEventListener("message", ({ data }) => {
  if (data?.theme === "light" || data?.theme === "dark") document.documentElement.dataset.theme = data.theme;
});
if (parent !== window) parent.postMessage("ready", "*");
