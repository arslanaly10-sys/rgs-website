/*
 * RGS Scaffold Calculator embed.
 * Put this where the calculator should appear on rgsksa.com:
 *   <div data-rgs-calculator data-lang="en"></div>
 *   <script src="https://rgs-website-navy.vercel.app/calculator-embed.js" async></script>
 * data-lang can be "en" or "ar". The frame grows with its content.
 */
(function () {
  var script = document.currentScript;
  var origin = script ? new URL(script.src).origin : "https://rgs-website-navy.vercel.app";
  var boxes = document.querySelectorAll("[data-rgs-calculator]");
  var frames = [];
  for (var i = 0; i < boxes.length; i++) {
    var box = boxes[i];
    if (box.getAttribute("data-rgs-ready")) continue;
    box.setAttribute("data-rgs-ready", "1");
    var lang = box.getAttribute("data-lang") === "ar" ? "ar" : "en";
    var f = document.createElement("iframe");
    f.src = origin + "/calculator/" + lang + "?embed=1";
    f.title = lang === "ar" ? "حاسبة السقالات من RGS" : "RGS Scaffold Calculator";
    f.loading = "lazy";
    f.style.cssText = "width:100%;border:0;display:block;min-height:900px;";
    f.setAttribute("allow", "clipboard-write");
    box.appendChild(f);
    frames.push(f);
  }
  window.addEventListener("message", function (e) {
    if (e.origin !== origin || !e.data || e.data.type !== "rgs-calculator:height") return;
    for (var j = 0; j < frames.length; j++) {
      if (frames[j].contentWindow === e.source) frames[j].style.height = Math.ceil(e.data.height) + "px";
    }
  });
})();
