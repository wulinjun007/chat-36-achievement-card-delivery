// 隐藏成就卡：场景预设、校验、排版（与渲染无关，浏览器与 Node 通用）
(function (root) {
  var CHAT = "来源：用户 Grok 对话，未独立核验";
  // 5 个场景预设：文案示例和推荐风格取自对话表格
  var PRESETS = [
    { id: "party", name: "朋友聚会", nick: "阿杰", text: "第一次喝到断片还记得回家的路", style: "retro", title: "隐藏成就 · 聚会" },
    { id: "couple", name: "情侣纪念", nick: "小雨", text: "一起看完100部电影后仍互相嫌弃品味", style: "poster", title: "隐藏成就 · 纪念日" },
    { id: "office", name: "办公室", nick: "老王", text: "周会上把话题从加班成功转移到火锅", style: "minimal", title: "隐藏成就 · 办公室" },
    { id: "travel", name: "旅行解锁", nick: "Momo", text: "靠手绘地图找到深夜食堂", style: "neon", title: "隐藏成就 · 旅行" },
    { id: "birthday", name: "生日特别", nick: "豆豆", text: "被蛋糕砸脸后笑得最开心", style: "doodle", title: "隐藏成就 · 生日" }
  ];
  // 5 种风格：名字取自对话，配色是本站定的
  var STYLES = {
    retro: { name: "复古游戏", bg: "#0f380f", panel: "#306230", fg: "#9bbc0f", accent: "#8bac0f", font: "monospace", frame: "pixel" },
    minimal: { name: "现代简约", bg: "#f4f2ee", panel: "#ffffff", fg: "#1c1c1c", accent: "#c4462b", font: "sans-serif", frame: "line" },
    neon: { name: "霓虹赛博", bg: "#101414", panel: "#1b2222", fg: "#f2f2f2", accent: "#ff5a36", font: "sans-serif", frame: "glow" },
    doodle: { name: "可爱手绘", bg: "#fff4d6", panel: "#fffdf6", fg: "#3a2a20", accent: "#e2463d", font: "sans-serif", frame: "wobble" },
    poster: { name: "电影海报", bg: "#1a1210", panel: "#2a1d18", fg: "#f5e6c8", accent: "#d9a441", font: "serif", frame: "bars" }
  };
  // 输出尺寸：900×1200 来自对话，另两种是本站加的（建议值）
  var SIZES = { card: { w: 900, h: 1200, name: "卡片 900×1200" }, story: { w: 1080, h: 1920, name: "竖屏 1080×1920" }, square: { w: 1080, h: 1080, name: "方图 1080×1080" } };
  var LIMIT = { nick: 12, text: 40 }; // 建议值
  function len(s) { return Array.from(String(s || "")).length; }
  function validate(d) {
    var e = {};
    var n = String(d.nick || "").trim(), t = String(d.text || "").trim();
    if (!n) e.nick = "请填昵称"; else if (len(n) > LIMIT.nick) e.nick = "昵称最多 " + LIMIT.nick + " 个字";
    if (len(t) < 2) e.text = "成就内容至少 2 个字"; else if (len(t) > LIMIT.text) e.text = "成就内容最多 " + LIMIT.text + " 个字";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date || "")) e.date = "日期格式应为 年-月-日";
    else { var p = d.date.split("-").map(Number), dt = new Date(Date.UTC(p[0], p[1] - 1, p[2])); if (dt.getUTCMonth() !== p[1] - 1 || dt.getUTCDate() !== p[2]) e.date = "这一天不存在"; }
    if (!STYLES[d.style]) e.style = "未知风格";
    return e;
  }
  // 按测量函数折行：中文逐字可断，英文和数字整词不拆
  function tokens(s) { return String(s).match(/[A-Za-z0-9.,!?'%-]+|\s+|./gu) || []; }
  function wrap(text, maxW, measure) {
    var lines = [], cur = "";
    tokens(text).forEach(function (tk) {
      if (/^\s+$/.test(tk) && !cur) return;
      var tryS = cur + tk;
      if (measure(tryS) <= maxW || !cur) cur = tryS; else { lines.push(cur.trim()); cur = /^\s+$/.test(tk) ? "" : tk; }
    });
    if (cur.trim()) lines.push(cur.trim());
    return lines;
  }
  // 找最大字号，使行数不超过 maxLines
  function fit(text, maxW, maxLines, sizes, measureAt) {
    for (var i = 0; i < sizes.length; i++) { var s = sizes[i], l = wrap(text, maxW, function (x) { return measureAt(x, s); }); if (l.length <= maxLines) return { size: s, lines: l }; }
    var s2 = sizes[sizes.length - 1], l2 = wrap(text, maxW, function (x) { return measureAt(x, s2); });
    return { size: s2, lines: l2.slice(0, maxLines), cut: true };
  }
  function fmtDate(d) { var p = d.split("-"); return p[0] + "." + p[1] + "." + p[2]; }
  // 生成绘制指令；坐标按 900 宽的基准比例缩放
  function layout(d, sizeKey, measureAt) {
    var S = SIZES[sizeKey] || SIZES.card, st = STYLES[d.style] || STYLES.retro, k = S.w / 900, ops = [];
    var pad = 60 * k, pw = S.w - 2 * pad, ph = S.h - 2 * pad;
    ops.push({ t: "rect", x: 0, y: 0, w: S.w, h: S.h, c: st.bg });
    ops.push({ t: "rect", x: pad, y: pad, w: pw, h: ph, c: st.panel, frame: st.frame, stroke: st.accent, lw: 6 * k });
    var cx = S.w / 2, y = pad + 110 * k;
    ops.push({ t: "text", s: d.title || "隐藏成就", x: cx, y: y, size: Math.round(40 * k), c: st.accent, font: st.font, bold: true, align: "center" });
    var badgeR = Math.min(pw, ph) * 0.16; y += 60 * k + badgeR;
    ops.push({ t: "badge", x: cx, y: y, r: badgeR, c: st.accent, bg: st.bg });
    y += badgeR + 90 * k;
    var sizes = [72, 64, 56, 50, 44, 40].map(function (v) { return Math.round(v * k); });
    var maxLines = S.h / S.w > 1.6 ? 5 : S.h / S.w > 1.1 ? 4 : 3;
    var f = fit(d.text, pw - 100 * k, maxLines, sizes, function (x, s) { return measureAt(x, s, st.font, true); });
    f.lines.forEach(function (l, i) { ops.push({ t: "text", s: l, x: cx, y: y + i * f.size * 1.3, size: f.size, c: st.fg, font: st.font, bold: true, align: "center" }); });
    y += f.lines.length * f.size * 1.3 + 50 * k;
    ops.push({ t: "text", s: "达成者  " + d.nick, x: cx, y: y, size: Math.round(40 * k), c: st.fg, font: st.font, align: "center" });
    ops.push({ t: "text", s: fmtDate(d.date), x: cx, y: S.h - pad - 70 * k, size: Math.round(34 * k), c: st.accent, font: "monospace", align: "center" });
    return { w: S.w, h: S.h, ops: ops, cut: !!f.cut, textSize: f.size, lines: f.lines.length };
  }
  function applyPreset(d, id) { var p = PRESETS.filter(function (x) { return x.id === id; })[0]; if (!p) return d; return { scene: id, nick: p.nick, text: p.text, date: d.date, style: p.style, title: p.title }; }
  function filename(d, sizeKey) {
    var clean = function (s) { return String(s).replace(/[\\/:*?"<>|\s]+/g, "").slice(0, 12); };
    return "成就卡-" + clean(d.nick) + "-" + d.date + "-" + (STYLES[d.style] ? STYLES[d.style].name : "") + "-" + (SIZES[sizeKey] ? SIZES[sizeKey].w + "x" + SIZES[sizeKey].h : "") + ".png";
  }
  // 单笔人工时间估算：所有参数都是建议值，由用户改
  function timeModel(p) {
    var manual = p.manualMin, self = p.selfMin, fix = p.fixRate / 100 * p.fixMin;
    var perOrder = self + fix, saved = manual - perOrder;
    return { perOrder: Math.round(perOrder * 10) / 10, saved: Math.round(saved * 10) / 10, savedPct: manual ? Math.round(saved / manual * 1000) / 10 : 0, monthHours: Math.round(saved * p.orders / 60 * 10) / 10 };
  }
  var api = { CHAT: CHAT, PRESETS: PRESETS, STYLES: STYLES, SIZES: SIZES, LIMIT: LIMIT, validate: validate, wrap: wrap, fit: fit, layout: layout, applyPreset: applyPreset, filename: filename, timeModel: timeModel, len: len };
  if (typeof module !== "undefined") module.exports = api; else root.CardCore = api;
})(this);
