(function () {
  if (window.__debugOverlayCleanup) {
    window.__debugOverlayCleanup();
  }

  var STYLE_ID = "debug-overlay-style";
  var RULER_ID = "debug-overlay-ruler";
  var PANEL_ID = "debug-overlay-panel";

  var existingStyle = document.getElementById(STYLE_ID);
  if (existingStyle) {
    existingStyle.remove();
  }

  var style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = [
    ".debug-section{position:relative;}",
    ".debug-section::before{content:'';position:absolute;left:0;right:0;top:0;border-top:2px solid #ff0000;pointer-events:none;z-index:50;}",
    ".debug-ruler{position:fixed;top:0;right:12px;height:100vh;width:64px;pointer-events:none;z-index:9999;font-family:Inter,ui-sans-serif,system-ui;color:#000;}",
    ".debug-ruler::before{content:'';position:absolute;top:0;bottom:0;right:28px;width:1px;background:rgba(0,0,0,0.4);}",
    ".debug-ruler-tick{position:absolute;right:0;display:flex;align-items:center;gap:6px;font-size:10px;letter-spacing:0.12em;transform:translateY(-50%);}",
    ".debug-ruler-tick::before{content:'';display:block;width:14px;height:1px;background:rgba(0,0,0,0.5);}",
    ".debug-panel{position:fixed;bottom:24px;right:96px;z-index:9999;width:220px;border:1px solid rgba(0,0,0,0.6);background:rgba(255,255,255,0.8);padding:12px 16px;border-radius:16px;color:#000;font-family:Inter,ui-sans-serif,system-ui;backdrop-filter:blur(8px);}",
    ".debug-panel-title{font-size:10px;font-weight:600;letter-spacing:0.3em;color:rgba(0,0,0,0.7);}",
    ".debug-panel-list{margin-top:12px;display:grid;gap:8px;font-size:12px;}",
    ".debug-panel-row{display:flex;align-items:center;justify-content:space-between;gap:8px;}",
    ".debug-panel-button{border:1px solid rgba(0,0,0,0.4);background:transparent;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:600;cursor:pointer;}",
  ].join("");
  document.head.appendChild(style);

  document.querySelectorAll("section").forEach(function (section) {
    section.classList.add("debug-section");
  });

  var ruler = document.getElementById(RULER_ID);
  if (ruler) {
    ruler.remove();
  }
  ruler = document.createElement("div");
  ruler.id = RULER_ID;
  ruler.className = "debug-ruler";
  for (var i = 0; i <= 10; i += 1) {
    var mark = i * 10;
    var tick = document.createElement("div");
    tick.className = "debug-ruler-tick";
    tick.style.top = mark + "%";
    tick.textContent = mark + "%";
    ruler.appendChild(tick);
  }
  document.body.appendChild(ruler);

  var panel = document.getElementById(PANEL_ID);
  if (panel) {
    panel.remove();
  }
  panel = document.createElement("div");
  panel.id = PANEL_ID;
  panel.className = "debug-panel";
  panel.innerHTML = [
    "<div class='debug-panel-title'>SECTION TOP</div>",
    "<div class='debug-panel-list'></div>",
  ].join("");
  document.body.appendChild(panel);

  var list = panel.querySelector(".debug-panel-list");

  var rafId = 0;
  var update = function () {
    var sections = Array.prototype.slice.call(
      document.querySelectorAll(".debug-section")
    );
    var viewportHeight = Math.max(window.innerHeight, 1);
    var visible = sections.filter(function (section) {
      var rect = section.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < viewportHeight;
    });

    list.innerHTML = "";
    visible.forEach(function (section) {
      var rect = section.getBoundingClientRect();
      var topPercent = (rect.top / viewportHeight) * 100;
      var id =
        section.getAttribute("id") ||
        section.getAttribute("data-debug-label") ||
        "section";

      var row = document.createElement("div");
      row.className = "debug-panel-row";

      var label = document.createElement("span");
      label.textContent = id;
      label.style.overflow = "hidden";
      label.style.textOverflow = "ellipsis";
      label.style.whiteSpace = "nowrap";
      label.style.maxWidth = "120px";

      var button = document.createElement("button");
      button.className = "debug-panel-button";
      button.type = "button";
      button.textContent = topPercent.toFixed(1) + "%";
      button.addEventListener("click", function () {
        navigator.clipboard.writeText(
          id + ": " + topPercent.toFixed(1) + "%"
        );
      });

      row.appendChild(label);
      row.appendChild(button);
      list.appendChild(row);
    });
  };

  var scheduleUpdate = function () {
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(update);
  };

  scheduleUpdate();
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);

  window.__debugOverlayCleanup = function () {
    cancelAnimationFrame(rafId);
    window.removeEventListener("scroll", scheduleUpdate);
    window.removeEventListener("resize", scheduleUpdate);
    if (ruler) ruler.remove();
    if (panel) panel.remove();
    if (style) style.remove();
  };
})();
