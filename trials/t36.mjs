import { createCanvas } from "canvas";
import { StaticCanvas, FabricText, Rect } from "fabric/node";
import fs from "fs";
const out = { versions: {} };
for (const p of ["canvas", "fabric"]) { const j = JSON.parse(fs.readFileSync("node_modules/" + p + "/package.json")); out.versions[p] = j.version + " / " + j.license; }
// node-canvas：画一张 900×1200 成就卡并导出 PNG
const c = createCanvas(900, 1200), x = c.getContext("2d");
x.fillStyle = "#0f380f"; x.fillRect(0, 0, 900, 1200); x.fillStyle = "#9bbc0f"; x.font = "bold 64px sans-serif"; x.fillText("ACHIEVEMENT", 120, 300);
const buf = c.toBuffer("image/png"); fs.writeFileSync("card_node_canvas.png", buf);
out.nodeCanvas = { bytes: buf.length, pngSig: buf.subarray(1, 4).toString(), width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), textWidth: Math.round(x.measureText("ACHIEVEMENT").width) };
// fabric：可编辑对象模型，改文字后重新导出
const fc = new StaticCanvas(null, { width: 900, height: 1200, backgroundColor: "#c4c0b8" });
const t = new FabricText("聚会成就", { left: 100, top: 200, fontSize: 72, fill: "#0f380f" });
fc.add(new Rect({ left: 60, top: 160, width: 780, height: 880, fill: "#9bbc0f" }), t); fc.renderAll();
const w1 = Math.round(t.width); t.set({ text: "聚会成就：最后一个走" }); fc.renderAll(); const w2 = Math.round(t.width);
const json = fc.toJSON(); const png = fc.toDataURL({ format: "png" });
fs.writeFileSync("card_fabric.png", Buffer.from(png.split(",")[1], "base64"));
out.fabric = { objects: json.objects.length, widthBefore: w1, widthAfter: w2, pngBytes: Math.round(png.length * 3 / 4) };
fs.writeFileSync("t36_out.json", JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
