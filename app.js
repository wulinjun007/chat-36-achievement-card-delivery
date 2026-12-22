(function () {
  var C = window.CardCore, $ = function (s) { return document.querySelector(s); }, KEY = "chat36-card";
  var cv = $("#cv"), ctx = cv.getContext("2d");
  function measureAt(ctx2) { return function (s, size, font, bold) { ctx2.font = (bold ? "700 " : "400 ") + size + "px " + fam(font); return ctx2.measureText(s).width; }; }
  function fam(f) { return f === "monospace" ? "ui-monospace, Menlo, monospace" : f === "serif" ? "'Noto Serif SC', 'Songti SC', serif" : "'PingFang SC','Noto Sans SC','Microsoft YaHei',sans-serif"; }
  function draw(c2, L) {
    var x = c2.getContext("2d"); c2.width = L.w; c2.height = L.h;
    L.ops.forEach(function (o) {
      if (o.t === "rect") {
        x.fillStyle = o.c; x.fillRect(o.x, o.y, o.w, o.h);
        if (o.frame) { x.strokeStyle = o.stroke; x.lineWidth = o.lw;
          if (o.frame === "pixel") { x.setLineDash([o.lw * 3, o.lw * 2]); }
          if (o.frame === "glow") { x.shadowColor = o.stroke; x.shadowBlur = o.lw * 4; }
          x.strokeRect(o.x + o.lw, o.y + o.lw, o.w - 2 * o.lw, o.h - 2 * o.lw); x.setLineDash([]); x.shadowBlur = 0;
          if (o.frame === "bars") { x.fillStyle = o.stroke; x.fillRect(o.x, o.y, o.w, o.lw * 4); x.fillRect(o.x, o.y + o.h - o.lw * 4, o.w, o.lw * 4); }
          if (o.frame === "wobble") { x.beginPath(); for (var i = 0; i <= 40; i++) { var px = o.x + 20 + (o.w - 40) * i / 40; x.lineTo(px, o.y + o.h - 30 + Math.sin(i) * 4); } x.stroke(); }
        }
      } else if (o.t === "badge") {
        x.fillStyle = o.c; x.beginPath(); for (var j = 0; j < 8; j++) { var a = Math.PI / 4 * j + Math.PI / 8; x.lineTo(o.x + Math.cos(a) * o.r, o.y + Math.sin(a) * o.r); } x.closePath(); x.fill();
        x.fillStyle = o.bg; x.beginPath(); x.moveTo(o.x, o.y - o.r * 0.5); for (var s = 1; s < 10; s++) { var b = Math.PI / 5 * s - Math.PI / 2, rr = s % 2 ? o.r * 0.22 : o.r * 0.5; x.lineTo(o.x + Math.cos(b) * rr, o.y + Math.sin(b) * rr); } x.closePath(); x.fill();
      } else if (o.t === "text") {
        x.fillStyle = o.c; x.textAlign = o.align || "left"; x.textBaseline = "middle"; x.font = (o.bold ? "700 " : "400 ") + o.size + "px " + fam(o.font); x.fillText(o.s, o.x, o.y);
      }
    });
  }
  var st = load();
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.nick != null) return s; } catch (e) {} var d = C.applyPreset({ date: today() }, "party"); d.size = "card"; return d; }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  $("#scene").innerHTML = C.PRESETS.map(function (p) { return '<option value="' + p.id + '">' + p.name + "</option>"; }).join("") + '<option value="custom">自定义</option>';
  $("#size").innerHTML = Object.keys(C.SIZES).map(function (k) { return '<option value="' + k + '">' + C.SIZES[k].name + "</option>"; }).join("");
  $("#stylebox").innerHTML = Object.keys(C.STYLES).map(function (k) { var s = C.STYLES[k]; return '<label class="sw"><input type="radio" name="style" value="' + k + '"><span style="--a:' + s.accent + ";--b:" + s.bg + '"></span>' + s.name + "</label>"; }).join("");
  function toForm() { $("#scene").value = st.scene || "custom"; $("#nick").value = st.nick; $("#text").value = st.text; $("#date").value = st.date; $("#size").value = st.size || "card"; var r = document.querySelector('input[name=style][value="' + st.style + '"]'); if (r) r.checked = true; }
  function fromForm() { var r = document.querySelector("input[name=style]:checked"); st.nick = $("#nick").value; st.text = $("#text").value; st.date = $("#date").value; st.size = $("#size").value; st.style = r ? r.value : st.style; }
  function render() {
    var e = C.validate(st);
    ["nick", "text", "date"].forEach(function (k) { $("#e-" + k).textContent = e[k] || ""; $("#" + k).setAttribute("aria-invalid", e[k] ? "true" : "false"); });
    $("#cnt").textContent = C.len(st.text) + " / " + C.LIMIT.text + " 字";
    var ok = !Object.keys(e).length; $("#dl").disabled = !ok;
    if (ok) { var L = C.layout(st, st.size, measureAt(ctx)); draw(cv, L); $("#pvinfo").textContent = C.SIZES[st.size].name + " · 正文 " + L.textSize + "px · " + L.lines + " 行" + (L.cut ? " · 太长被截断，建议缩短" : ""); }
    else $("#pvinfo").textContent = "先改好标红的字段，预览才会更新。";
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (er) {}
  }
  function thumbs() {
    $("#thumbs").innerHTML = C.PRESETS.map(function (p) { return '<button type="button" class="th" data-id="' + p.id + '"><canvas width="180" height="240" aria-hidden="true"></canvas><span>' + p.name + " · " + C.STYLES[p.style].name + "</span></button>"; }).join("");
    Array.prototype.forEach.call(document.querySelectorAll(".th"), function (b) {
      var d = C.applyPreset({ date: st.date && !C.validate(st).date ? st.date : today() }, b.dataset.id), tmp = document.createElement("canvas");
      draw(tmp, C.layout(d, "card", measureAt(tmp.getContext("2d")))); var c2 = b.querySelector("canvas"); c2.getContext("2d").drawImage(tmp, 0, 0, 180, 240);
      b.addEventListener("click", function () { var size = st.size; st = C.applyPreset(st, b.dataset.id); st.size = size; toForm(); render(); $("#status").textContent = "已切到「" + C.PRESETS.filter(function (x) { return x.id === b.dataset.id; })[0].name + "」"; });
    });
  }
  $("#cf").addEventListener("input", function (ev) { if (ev.target.id === "scene") return; fromForm(); if (ev.target.id === "nick" || ev.target.id === "text") { st.scene = "custom"; $("#scene").value = "custom"; } render(); });
  $("#scene").addEventListener("change", function () { if (this.value === "custom") { st.scene = "custom"; return; } var size = st.size; st = C.applyPreset(st, this.value); st.size = size; toForm(); render(); });
  $("#reset").addEventListener("click", function () { var id = st.scene && st.scene !== "custom" ? st.scene : "party", size = st.size; st = C.applyPreset(st, id); st.size = size; toForm(); render(); $("#status").textContent = "已恢复示例文案"; });
  $("#dl").addEventListener("click", function () {
    cv.toBlob(function (b) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = C.filename(st, st.size); document.body.appendChild(a); a.click(); a.remove(); $("#status").textContent = "已导出 " + a.download; }, "image/png");
  });
  function tm() { var v = function (id) { return parseFloat($(id).value) || 0; }; var r = C.timeModel({ manualMin: v("#m-manual"), selfMin: v("#m-self"), fixRate: v("#m-rate"), fixMin: v("#m-fix"), orders: v("#m-orders") });
    $("#m-out").innerHTML = "每单人工 <b>" + r.perOrder + "</b> 分钟，比人工出图省 <b>" + r.saved + "</b> 分钟（" + r.savedPct + "%）；按每月订单数约省 <b>" + r.monthHours + "</b> 小时。全部是按你填的建议值算的。"; }
  Array.prototype.forEach.call(document.querySelectorAll(".tm input"), function (i) { i.addEventListener("input", tm); });
  toForm(); render(); thumbs(); tm();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { render(); });
})();
