// Shared by every page. Runs in <head> so the device is known before the page paints.
// Without JavaScript every page shows its default (Mac) content.
(function () {
  var ua = navigator.userAgent, device = null;
  if (!/bot|crawl|spider|slurp|preview/i.test(ua)) {
    if (/Android/i.test(ua)) device = "android";
    else if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) device = "ios";
    else if (/Macintosh|Mac OS X/.test(ua)) device = "mac";
    else device = "other";
  }
  if (device) document.documentElement.setAttribute("data-device", device);

  document.addEventListener("DOMContentLoaded", function () {
    // On Android, the menu's Download button goes to TellWell for Android.
    var cta = document.querySelector("nav .nav-cta");
    if (device === "android" && cta && !/^\/(android|hindi)\//.test(location.pathname)) cta.href = "/android/";
    // On a Mac, a Download button that points at the platform chooser goes straight to the Mac install steps.
    if (device === "mac" && cta && /#get$/.test(cta.getAttribute("href"))) cta.href = "/mac/#install";

    // The Platforms menu closes on Escape or a click outside it.
    var menu = document.querySelector("details.platforms");
    if (!menu) return;
    document.addEventListener("click", function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary").focus(); }
    });
  });
})();
