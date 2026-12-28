function G() {
	return {
		inputs: /* @__PURE__ */ new Float32Array(6),
		hidden: /* @__PURE__ */ new Float32Array(6),
		outputs: /* @__PURE__ */ new Float32Array(2)
	};
}
function $(e, t, n, r) {
	let i = t;
	for (let t = 0; t < r.length; t++) {
		let a = 0;
		for (let t = 0; t < n.length; t++) a += e[i++] * n[t];
		r[t] = Math.tanh(a + e[i++]);
	}
}
function n(e) {
	return Math.sqrt(-2 * Math.log(1 - e())) * Math.cos(2 * Math.PI * e());
}
function r(e) {
	return Float32Array.from({ length: 56 }, () => n(e));
}
function i(e, t, n) {
	return e.map((e, r) => n() < .5 ? e : t[r]);
}
function a(e, t, r, i) {
	return e.map((e) => i() < t ? e + n(i) * r : e);
}
var o = (e, t) => e[(t % e.length + e.length) % e.length];
function s(e) {
	return e.reduce((t, n, r) => {
		let i = o(e, r + 1);
		return t + Math.hypot(i.x - n.x, i.y - n.y);
	}, 0);
}
function c(e) {
	let t = s(e), n = Math.max(8, Math.round(t / 10)), r = t / n, i = [], a = 0;
	for (let t = 0; t < e.length; t++) {
		let s = e[t], c = o(e, t + 1), l = Math.hypot(c.x - s.x, c.y - s.y);
		for (; i.length < n && i.length * r <= a + l;) {
			let e = l === 0 ? 0 : (i.length * r - a) / l;
			i.push({
				x: s.x + (c.x - s.x) * e,
				y: s.y + (c.y - s.y) * e
			});
		}
		a += l;
	}
	return i;
}
function l(e, t) {
	return e.map((n, r) => {
		if (!t(r)) return n;
		let i = o(e, r - 1), a = o(e, r + 1);
		return {
			x: (i.x + 2 * n.x + a.x) / 4,
			y: (i.y + 2 * n.y + a.y) / 4
		};
	});
}
function u(e, t) {
	let n = o(e, t - 3), r = e[t], i = o(e, t + 3), a = Math.abs((r.x - n.x) * (i.y - n.y) - (r.y - n.y) * (i.x - n.x)), s = Math.hypot(r.x - n.x, r.y - n.y) * Math.hypot(i.x - r.x, i.y - r.y) * Math.hypot(i.x - n.x, i.y - n.y);
	return a < 1e-6 ? Math.hypot(i.x - n.x, i.y - n.y) < 10 ? 0 : 1e400 : s / (2 * a);
}
function d(e, t, n) {
	if (e.length < 3 || s(e) < 1100) return { error: "That loop is too small. Try a bigger one." };
	let r = c(e.map((e) => ({
		x: Math.min(t - 46, Math.max(46, e.x)),
		y: Math.min(n - 46, Math.max(46, e.y))
	})));
	for (let e = 0; e < 10; e++) r = l(r, () => !0);
	let i = function(e) {
		for (let t = 0; t < 900; t++) {
			let n = /* @__PURE__ */ new Set();
			for (let t = 0; t < e.length; t++) if (!(u(e, t) >= 64)) for (let r = -7; r <= 7; r++) n.add((t + r + e.length) % e.length);
			if (n.size === 0) return e;
			if (e = l(e, (e) => n.has(e)), t % 10 == 9 && (e = c(e)), e.length * 10 < 550) return null;
		}
		return null;
	}(c(r));
	if (!i) return { error: "Those corners are too tight to drive. Try a rounder loop." };
	r = function(e) {
		let t = 0, n = 1e400;
		for (let r = 0; r < e.length; r++) {
			let i = 0;
			for (let t = -4; t <= 16; t++) i += 1 / u(e, (r + t + e.length) % e.length);
			i < n && (n = i, t = r);
		}
		return [...e.slice(t), ...e.slice(0, t)];
	}(c(i));
	let a = s(r);
	return a < 1100 ? { error: "That loop is too small. Try a bigger one." } : a > 9e3 ? { error: "That track is too long. Try a simpler loop." } : {
		width: t,
		height: n,
		points: r,
		length: a,
		clearance: function(e, t, n) {
			let r = Math.ceil(t / 4), i = Math.ceil(n / 4), a = new Float32Array(r * i).fill(-20);
			for (let t of e) {
				let e = Math.max(0, Math.floor((t.x - 54) / 4)), n = Math.min(r - 1, Math.ceil((t.x + 54) / 4)), o = Math.max(0, Math.floor((t.y - 54) / 4)), s = Math.min(i - 1, Math.ceil((t.y + 54) / 4));
				for (let i = o; i <= s; i++) for (let o = e; o <= n; o++) {
					let e = 34 - Math.hypot((o + .5) * 4 - t.x, (i + .5) * 4 - t.y), n = i * r + o;
					e > a[n] && (a[n] = e);
				}
			}
			return (e, t) => {
				let n = Math.floor(e / 4), o = Math.floor(t / 4);
				return n < 0 || o < 0 || n >= r || o >= i ? -20 : a[o * r + n];
			};
		}(r, t, n)
	};
}
var f = [
	[
		[.1, .2],
		[.42, .12],
		[.52, .42],
		[.66, .14],
		[.92, .2],
		[.9, .82],
		[.62, .86],
		[.5, .66],
		[.36, .88],
		[.08, .8]
	],
	[
		[.08, .5],
		[.16, .12],
		[.5, .2],
		[.86, .1],
		[.94, .42],
		[.7, .5],
		[.92, .66],
		[.84, .9],
		[.46, .84],
		[.36, .54],
		[.24, .88],
		[.1, .84]
	],
	[
		[.08, .14],
		[.3, .12],
		[.34, .6],
		[.5, .62],
		[.54, .12],
		[.92, .14],
		[.92, .46],
		[.74, .5],
		[.74, .88],
		[.08, .88]
	]
];
f.length;
function p(e, t, n) {
	let r = n > t, i = d(f[e % f.length].map(([e, i]) => r ? {
		x: i * t,
		y: e * n
	} : {
		x: e * t,
		y: i * n
	}), t, n);
	if ("error" in i) throw Error(`Preset ${e}: ${i.error}`);
	return i;
}
// src/car.ts
var m = 1 / 60, h = [
	-70,
	-30,
	0,
	30,
	70
].map((e) => e * Math.PI / 180), g = 260, ee = 420, _ = 40, te = 3.4, v = 640;
function y(e, t = 0) {
	let [n, r] = e.points, i = Math.atan2(r.y - n.y, r.x - n.x);
	return {
		x: n.x - Math.sin(i) * t,
		y: n.y + Math.cos(i) * t,
		angle: i,
		speed: 0,
		index: 0,
		progress: 0,
		time: 0
	};
}
function b(e, t, n, r) {
	let i = Math.cos(r), a = Math.sin(r), o = 0;
	for (; o < 240;) {
		let r = e.clearance(t + i * o, n + a * o);
		if (r <= 1) return o;
		o += Math.max(r, 3);
	}
	return 240;
}
function x(e, t, n, r) {
	let i = r > 0 ? r * g : r * ee;
	e.speed = Math.min(330, Math.max(0, e.speed + (i - _) * m));
	let a = e.speed > 0 ? v / e.speed : 0, o = Math.min(te * Math.min(1, e.speed / 60), a);
	e.angle += n * o * m, e.x += Math.cos(e.angle) * e.speed * m, e.y += Math.sin(e.angle) * e.speed * m, e.time += m;
	let s = t.points.length, c = 1e400, l = 0;
	for (let n = -4; n <= 6; n++) {
		let r = t.points[(e.index + n + s) % s], i = (r.x - e.x) ** 2 + (r.y - e.y) ** 2;
		i < c && (c = i, l = n);
	}
	return e.index = (e.index + l + s) % s, e.progress += l, t.clearance(e.x, e.y) <= 0 || c > 2601 ? "off" : e.progress >= s ? "lap" : "driving";
}
function S(e, t, n, r) {
	return h.forEach((n, i) => {
		r.inputs[i] = b(t, e.x, e.y, e.angle + n) / 240;
	}), r.inputs[h.length] = e.speed / 330, $(n, 0, r.inputs, r.hidden), $(n, 42, r.hidden, r.outputs), x(e, t, r.outputs[0], r.outputs[1]);
}
// src/draw.ts
var C = "#ff5a3c", w = "#c9ccd4", T = "#5fd4ff", E = "#1b1d25", D = "rgba(255, 255, 255, 0.32)";
function O(e, t, n) {
	e.beginPath(), t.forEach((t, n) => n === 0 ? e.moveTo(t.x, t.y) : e.lineTo(t.x, t.y)), n && e.closePath();
}
function k(e, t, n, r) {
	e.save(), e.translate(t.x, t.y), e.rotate(t.angle), e.scale(r, r), e.fillStyle = n, e.beginPath(), e.roundRect(-11, -5.5, 22, 11, 3.5), e.fill(), e.fillStyle = "rgba(10, 11, 15, 0.75)", e.fillRect(1, -4, 5, 8), e.restore();
}
var ne = 6;
function A(e, t, n, r, i, a) {
	let o = i ? C : w;
	n.length > 1 && (O(e, n, !1), e.lineCap = "round", e.lineJoin = "round", e.globalAlpha = .35, e.strokeStyle = o, e.lineWidth = 4 * a, e.stroke(), e.globalAlpha = 1), k(e, t, o, a * 1.2), e.fillStyle = o, e.font = `600 ${13 * a}px ui-monospace, monospace`, e.textAlign = "center", e.fillText(r, t.x, t.y - 16 * a);
}
var re = [
	"Far left",
	"Left",
	"Ahead",
	"Right",
	"Far right",
	"Speed"
], j = ["Steering", "Pedals"], M = 4, N = 20, P = 5, F = 45, I = 1.5, L = 3, R = 120;
function z(e, t) {
	return {
		genome: e,
		activity: G(),
		car: y(t),
		state: "driving",
		furthest: 0,
		lastGain: 0
	};
}
function B(e, t) {
	return e.state === "finished" && t.state === "finished" ? e.car.time - t.car.time : e.state === "finished" ? -1 : t.state === "finished" ? 1 : t.furthest - e.furthest;
}
function V(e, t, n = P) {
	let o = () => e[Math.floor(t() ** 2 * N)], s = e.slice(0, M);
	for (; s.length < 100 - n;) {
		let e = t() < .3 ? i(o(), o(), t) : o(), n = [
			.1,
			.3,
			.8
		][Math.floor(t() * 3)];
		s.push(a(e, .15, n, t));
	}
	for (; s.length < 100;) s.push(r(t));
	return s;
}
var H = class {
	track;
	generation = 1;
	drivers;
	champion = null;
	history = [];
	clock = 0;
	firstFinish = 1e400;
	random;
	constructor(e, t = Math.random, n) {
		this.track = e, this.random = t, this.drivers = Array.from({ length: 100 }, (i, o) => z(n ? o === 0 ? n : a(n, .15, .3, t) : r(t), e));
	}
	get driving() {
		return this.drivers.reduce((e, t) => e + +(t.state === "driving"), 0);
	}
	get leader() {
		return this.drivers.reduce((e, t) => t.state === "driving" == (e.state === "driving") ? t.car.progress > e.car.progress ? t : e : t.state === "driving" ? t : e);
	}
	step(e) {
		this.clock += m;
		let t = 0;
		for (let n of this.drivers) {
			if (n.state !== "driving") continue;
			let r = S(n.car, this.track, n.genome, n.activity);
			n.car.progress > n.furthest && (n.furthest = n.car.progress, n.lastGain = this.clock), r === "lap" ? (n.state = "finished", this.firstFinish = Math.min(this.firstFinish, this.clock), (!this.champion || n.car.time < this.champion.time) && (this.champion = {
				genome: n.genome,
				time: n.car.time,
				generation: this.generation
			})) : r === "off" || this.clock - n.lastGain > I ? (n.state = "crashed", e?.(n.car)) : t++;
		}
		let n = Math.min(this.firstFinish + L, this.track.points.length * 10 / R);
		return t === 0 || this.clock >= n;
	}
	nextGeneration() {
		let e = [...this.drivers].sort(B);
		this.history.push(Math.min(1, e[0].furthest / this.track.points.length));
		let t = this.history.slice(0, -5), n = !this.champion && t.length > 0 && Math.max(...this.history) <= Math.max(...t), r = V(e.map((e) => e.genome), this.random, n ? F : P);
		this.drivers = r.map((e) => z(e, this.track)), this.generation++, this.clock = 0, this.firstFinish = 1e400;
	}
}, 
// src/trained.ts
U = Float32Array.from([
	-.2311,
	1.5088,
	.8853,
	2.098,
	-.4757,
	-2.0211,
	.0243,
	.5216,
	-1.3705,
	-.1158,
	3.4658,
	1.2948,
	-.4267,
	-.6735,
	1.0143,
	-.5702,
	-1.2689,
	2.3197,
	-2.7647,
	.3773,
	-.1754,
	-.5002,
	-.6495,
	1.4058,
	2.7113,
	-.9002,
	-1.1312,
	-.3358,
	.065,
	-1.4103,
	3.1749,
	-2.5458,
	-.8781,
	-.293,
	.1736,
	-1.0651,
	.6851,
	-2.013,
	1.748,
	-.8832,
	-.8125,
	3.0292,
	.4374,
	.2205,
	1.8,
	4.6385,
	-.4912,
	-1.9412,
	.9593,
	3.9124,
	-1.1686,
	-1.1478,
	1.8501,
	2.5165,
	1.0408,
	.1501
]), 
// src/outlap.ts
W = "outlap-unlocked", e = [
	1,
	2,
	10
], K = .5, q = 3, J = .5, Y = 45, ie = 400, X = 260, ae = `
<style>
:host {
  --accent: var(--outlap-accent, #ff5a3c);
  --line: rgba(255, 255, 255, 0.14);
  --muted: #9a9da6;
  display: block;
  color: #f2f2f0;
  line-height: 1.4;
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }
.card { border: 1px solid var(--line); border-radius: 1rem; background: #0e1016; overflow: hidden; }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 1.5rem; padding: 0.75rem 1rem; }
.stats { display: flex; flex-wrap: wrap; gap: 0.25rem 1.5rem; margin: 0; }
.stats div { display: flex; align-items: baseline; gap: 0.5rem; }
dt { font-size: 0.7rem; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); }
dd { margin: 0; font-size: 1rem; font-weight: 600; font-variant-numeric: tabular-nums; }
.history { display: flex; align-items: flex-end; gap: 2px; height: 1.75rem; margin-left: auto; }
.history i { width: 5px; min-height: 2px; border-radius: 1px; background: rgba(255, 255, 255, 0.3); }
.history i.lap { background: var(--accent); }
.stage { position: relative; border-block: 1px solid var(--line); }
canvas { display: block; width: 100%; }
.stage.drawing canvas { cursor: crosshair; touch-action: none; }
.overlay { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 1rem; padding: 1rem; text-align: center; pointer-events: none; }
.overlay p { margin: 0; }
.overlay.shade { background: rgba(10, 11, 15, 0.72); pointer-events: auto; }
.big { font-family: var(--outlap-display, inherit); font-size: clamp(2rem, 7vw, 4.5rem); font-weight: var(--outlap-display-weight, 700); line-height: 1; text-transform: uppercase; }
.message { flex: 1 1 16rem; margin: 0; font-size: 0.9rem; color: var(--muted); }
.buttons { display: flex; flex-wrap: wrap; gap: 0.5rem; }
button {
  min-height: 2.5rem; padding: 0 1rem; border: 1px solid var(--line); border-radius: 999px;
  background: transparent; color: inherit; font: inherit; font-size: 0.85rem; cursor: pointer; pointer-events: auto;
}
button:hover:not(:disabled) { border-color: var(--accent); }
button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
button:disabled { color: var(--muted); cursor: not-allowed; }
button.primary:not(:disabled) { border-color: var(--accent); background: var(--accent); color: #0a0b0f; font-weight: 600; }
.speeds { display: flex; border: 1px solid var(--line); border-radius: 999px; }
.speeds button { border-color: transparent; padding: 0 0.8rem; }
.speeds button[aria-pressed="true"] { background: rgba(255, 255, 255, 0.14); }
.pads { display: flex; gap: 0.5rem; padding: 0.75rem 1rem 0; }
.pads button { width: 4.5rem; height: 4.5rem; padding: 0; font-size: 1.25rem; touch-action: none; user-select: none; -webkit-user-select: none; }
.pads button:nth-child(3) { margin-left: auto; font-size: 0.8rem; }
.brain { display: grid; gap: 1.5rem; padding: 1.5rem 1rem; border-top: 1px solid var(--line); }
.brain h3 { margin: 0; font-family: var(--outlap-display, inherit); font-size: 1.75rem; font-weight: var(--outlap-display-weight, 700); line-height: 1.1; text-transform: uppercase; }
.brain p { margin: 0.75rem 0 0; font-size: 0.9rem; color: var(--muted); }
@media (min-width: 800px) { .brain { grid-template-columns: 1fr 1.6fr; padding: 1.5rem; } }
</style>
<div class="card">
  <div class="row">
    <dl class="stats">
      <div><dt id="label-a"></dt><dd id="value-a"></dd></div>
      <div><dt id="label-b"></dt><dd id="value-b"></dd></div>
      <div><dt id="label-c"></dt><dd id="value-c"></dd></div>
    </dl>
    <div class="history" id="history" role="img"></div>
  </div>
  <div class="stage" id="stage">
    <canvas id="canvas" role="img" aria-label="Race track seen from above, with cars learning to drive round it"></canvas>
    <div class="overlay" id="overlay" hidden>
      <p class="big" id="headline"></p>
      <p id="detail"></p>
      <div class="buttons" id="result-buttons">
        <button class="primary" id="again">Race again</button>
        <button id="back">Back to training</button>
      </div>
    </div>
  </div>
  <div class="pads" id="pads" hidden>
    <button data-key="left" aria-label="Steer left">◀</button>
    <button data-key="right" aria-label="Steer right">▶</button>
    <button data-key="down">Brake</button>
  </div>
  <div class="row">
    <p class="message" id="message" aria-live="polite"></p>
    <div class="buttons" id="training-buttons">
      <button class="primary" id="race" disabled>Race the winner</button>
      <button id="draw">Draw a track</button>
      <button id="next">Next track</button>
      <button id="expert">Use a trained driver</button>
      <div class="speeds" role="group" aria-label="Training speed">
        ${e.map((e) => `<button data-speed="${e}" aria-label="${e} times speed">${e}×</button>`).join("")}
      </div>
      <button id="pause">Pause</button>
      <button id="open-brain" aria-expanded="false" aria-controls="brain"></button>
    </div>
    <div class="buttons" id="leave-buttons" hidden><button id="leave">Cancel</button></div>
  </div>
  <section class="brain" id="brain" aria-labelledby="brain-title" hidden>
    <div>
      <h3 id="brain-title">Inside its brain</h3>
      <p>This is the whole driver. Five distances to the edge of the road and the car's speed go in on the left. Steering and pedals come out on the right.</p>
      <p>Orange links push a neuron up and blue ones hold it down. Nobody chose these numbers. They're what was left after the crashes.</p>
    </div>
    <canvas id="brain-canvas" role="img" aria-label="Live diagram of the leading car's neural network"></canvas>
  </section>
</div>`, Z = {
	ArrowLeft: "left",
	ArrowRight: "right",
	ArrowUp: "up",
	ArrowDown: "down",
	KeyA: "left",
	KeyD: "right",
	KeyW: "up",
	KeyS: "down"
}, Q = (e) => `${e.toFixed(2)} s`, t = class extends HTMLElement {
	root = this.attachShadow({ mode: "open" });
	world = {
		width: 1200,
		height: 700
	};
	track;
	evolution;
	preset = 0;
	mode = "training";
	speed = 2;
	paused = !1;
	unlocked = !1;
	carried = 0;
	wait = 0;
	countdown = 0;
	marks = [];
	sketch = [];
	race = null;
	keys = /* @__PURE__ */ new Set();
	touch = !1;
	background = document.createElement("canvas");
	frame = 0;
	lastFrame = 0;
	cleanup = null;
	$(e) {
		return this.root.getElementById(e);
	}
	connectedCallback() {
		this.root.innerHTML = ae, this.cleanup = new AbortController();
		let { signal: e } = this.cleanup;
		this.clientWidth < 600 && (this.world = {
			width: 720,
			height: 900
		});
		let t = this.$("canvas");
		t.style.aspectRatio = `${this.world.width} / ${this.world.height}`, this.unlocked = function() {
			try {
				return localStorage.getItem(W) === "yes";
			} catch {
				return !1;
			}
		}(), this.paused = matchMedia("(prefers-reduced-motion: reduce)").matches, this.touch = matchMedia("(pointer: coarse)").matches;
		let n = (t, n) => this.$(t).addEventListener("click", n, { signal: e });
		n("race", () => this.startRace()), n("again", () => this.startRace()), n("back", () => this.backToTraining()), n("leave", () => this.backToTraining()), n("draw", () => this.startDrawing()), n("next", () => this.useTrack(p(++this.preset, this.world.width, this.world.height))), n("expert", () => this.useTrack(this.track, U)), n("pause", () => {
			this.paused = !this.paused, this.refresh();
		}), n("open-brain", () => {
			let e = this.$("brain");
			e.hidden = !e.hidden, this.refresh();
		});
		for (let t of this.root.querySelectorAll("[data-speed]")) t.addEventListener("click", () => {
			this.speed = Number(t.dataset.speed), this.paused = !1, this.refresh();
		}, { signal: e });
		this.listenForDrawing(t, e), this.listenForDriving(e);
		let r = new ResizeObserver(() => this.resize());
		r.observe(t), r.observe(this.$("brain-canvas"));
		let i = new IntersectionObserver(([e]) => {
			cancelAnimationFrame(this.frame), this.lastFrame = 0, this.keys.clear(), e.isIntersecting && (this.frame = requestAnimationFrame(this.tick));
		});
		i.observe(this), e.addEventListener("abort", () => {
			r.disconnect(), i.disconnect(), cancelAnimationFrame(this.frame);
		}), this.useTrack(p(this.preset, this.world.width, this.world.height));
	}
	disconnectedCallback() {
		this.cleanup?.abort();
	}
	useTrack(e, t) {
		this.track = e, this.evolution = new H(e, Math.random, t), this.marks = [], this.race = null, this.wait = 0, this.paintBackground(), this.setMode("training"), this.say(t ? "This driver practised on 36 tracks. The rest of the field are slightly altered copies of it." : "100 cars, no instructions. Most are about to crash.");
	}
	setMode(e) {
		this.mode = e, this.keys.clear(), this.refresh();
	}
	startDrawing() {
		this.sketch = [], this.setMode("drawing"), this.say("Draw one big loop. It joins up when you let go.");
	}
	backToTraining() {
		this.race = null, this.setMode("training"), this.describeTraining(), this.$("race").focus({ preventScroll: !0 });
	}
	startRace() {
		let { champion: e } = this.evolution;
		e && (this.race = {
			champion: e,
			activity: G(),
			rival: y(this.track),
			rivalDone: !1,
			player: y(this.track, 14),
			steer: 0,
			recovering: 0,
			clock: 0,
			trails: {
				rival: [],
				player: []
			}
		}, this.countdown = q, this.setMode("countdown"), this.say(this.touch ? "One lap. Steer with the arrows. The car accelerates by itself." : "One lap. Drive with the arrow keys or WASD. Esc to leave."), this.$("leave").focus({ preventScroll: !0 }));
	}
	finishRace() {
		let e = this.race, t = e.champion.time - e.player.time, n = t > 0, r = n && !this.unlocked;
		if (n) {
			this.unlocked = !0;
			try {
				localStorage.setItem(W, "yes");
			} catch {}
			this.dispatchEvent(new CustomEvent("outlap-win", {
				bubbles: !0,
				composed: !0,
				detail: { time: e.player.time }
			}));
		}
		r && (this.$("brain").hidden = !1), this.setMode("result"), this.$("headline").textContent = n ? "You win" : "The machine wins", this.$("detail").textContent = `You ${Q(e.player.time)}, AI ${Q(e.champion.time)}. ${n ? `${t.toFixed(2)} s ahead.` : `${Math.abs(t).toFixed(2)} s behind.`}`, this.say(r ? "Unlocked: see inside its brain, below." : n ? "Let it train longer for a harder race." : "It has had more practice than you."), this.$("again").focus({ preventScroll: !0 });
	}
	listenForDrawing(e, t) {
		let n = (t) => {
			let n = e.getBoundingClientRect();
			this.sketch.push({
				x: (t.clientX - n.left) / n.width * this.world.width,
				y: (t.clientY - n.top) / n.height * this.world.height
			});
		}, r = null;
		e.addEventListener("pointerdown", (t) => {
			this.mode === "drawing" && r === null && (r = t.pointerId, e.setPointerCapture(r), this.sketch = [], n(t));
		}, { signal: t }), e.addEventListener("pointermove", (e) => {
			e.pointerId === r && n(e);
		}, { signal: t }), e.addEventListener("pointerup", (e) => {
			if (e.pointerId !== r || (r = null, this.mode !== "drawing")) return;
			let t = d(this.sketch, this.world.width, this.world.height);
			this.sketch = [], "error" in t ? this.say(t.error) : this.useTrack(t);
		}, { signal: t }), e.addEventListener("pointercancel", () => {
			r = null, this.sketch = [];
		}, { signal: t });
	}
	listenForDriving(e) {
		window.addEventListener("keydown", (e) => {
			if (this.mode === "training" || this.mode === "result") return;
			if (e.code === "Escape") return this.backToTraining();
			let t = Z[e.code];
			!t || this.mode === "drawing" || e.ctrlKey || e.metaKey || e.altKey || (e.preventDefault(), this.keys.add(t));
		}, { signal: e }), window.addEventListener("keyup", (e) => {
			let t = Z[e.code];
			t && this.keys.delete(t);
		}, { signal: e }), window.addEventListener("blur", () => this.keys.clear(), { signal: e });
		for (let t of this.root.querySelectorAll("[data-key]")) {
			let n = t.dataset.key;
			t.addEventListener("pointerdown", (e) => {
				t.setPointerCapture(e.pointerId), this.keys.add(n);
			}, { signal: e });
			for (let r of ["pointerup", "pointercancel"]) t.addEventListener(r, () => this.keys.delete(n), { signal: e });
			t.addEventListener("contextmenu", (e) => e.preventDefault(), { signal: e });
		}
	}
	tick = (e) => {
		this.frame = requestAnimationFrame(this.tick);
		let t = this.lastFrame ? Math.min(.05, (e - this.lastFrame) / 1e3) : 0;
		for (this.lastFrame = e, this.mode === "training" && !this.paused ? this.carried += t * this.speed : (this.mode === "racing" || this.mode === "countdown") && (this.carried += t); this.carried >= m;) this.carried -= m, this.mode === "training" ? this.stepTraining() : this.mode === "countdown" ? this.stepCountdown() : this.mode === "racing" ? this.stepRace() : this.carried = 0;
		this.paint();
	};
	stepTraining() {
		if (this.wait > 0) {
			this.wait -= m, this.wait <= 0 && this.evolution.nextGeneration();
			return;
		}
		let { evolution: e } = this;
		e.step((t) => {
			this.marks.push({
				x: t.x,
				y: t.y,
				generation: e.generation
			}), this.marks.length > ie && this.marks.shift();
		}) && (this.wait = K, this.describeTraining(), this.refresh());
	}
	describeTraining() {
		let { champion: e, generation: t, drivers: n, track: r } = this.evolution;
		if (e) {
			this.say(e.generation === t ? `Generation ${t} set the best lap yet: ${Q(e.time)}. Race it now, or let it get faster.` : `Best lap is still ${Q(e.time)}, from generation ${e.generation}.`);
			return;
		}
		let i = Math.max(0, ...n.map((e) => e.furthest)) / r.points.length;
		this.say(`Generation ${t}: the best got ${Math.round(i * 100)}% of the way round. Its copies go next, with small random changes.`);
	}
	stepCountdown() {
		this.countdown -= m, this.countdown > 0 || (this.mode = "racing", this.refresh());
	}
	stepRace() {
		let e = this.race;
		e.clock += m, e.rivalDone || (e.rivalDone = S(e.rival, this.track, e.champion.genome, e.activity) !== "driving", e.rivalDone && this.say(`The AI finished in ${Q(e.champion.time)}. Keep going.`));
		let { player: t, trails: n } = e;
		if (e.recovering > 0) e.recovering -= m, t.time += m;
		else {
			let n = Number(this.keys.has("right")) - Number(this.keys.has("left"));
			e.steer += (n - e.steer) * .25;
			let r = this.keys.has("up") || this.touch && !this.keys.has("down"), i = x(t, this.track, e.steer, this.keys.has("down") ? -1 : +!!r);
			if (i === "lap") return this.finishRace();
			i === "off" && this.recover(e);
		}
		for (let [r, i] of [[e.rival, n.rival], [t, n.player]]) i.push({
			x: r.x,
			y: r.y
		}), i.length > Y && i.shift();
	}
	recover(e) {
		let { points: t } = this.track, n = t[e.player.index], r = t[(e.player.index + 1) % t.length];
		Object.assign(e.player, {
			x: n.x,
			y: n.y,
			angle: Math.atan2(r.y - n.y, r.x - n.x),
			speed: 0
		}), e.steer = 0, e.recovering = J, e.trails.player = [];
	}
	say(e) {
		this.$("message").textContent = e;
	}
	refresh() {
		let { mode: e, evolution: t } = this, n = e === "countdown" || e === "racing";
		this.$("stage").classList.toggle("drawing", e === "drawing"), this.$("training-buttons").hidden = e !== "training", this.$("leave-buttons").hidden = !(n || e === "drawing"), this.$("leave").textContent = n ? "Leave race" : "Cancel", this.$("pads").hidden = !(n && this.touch), this.$("overlay").hidden = e !== "result" && e !== "countdown", this.$("overlay").classList.toggle("shade", e === "result"), this.$("result-buttons").hidden = e !== "result", e === "countdown" && (this.$("detail").textContent = ""), this.$("race").disabled = !t.champion, this.$("pause").textContent = this.paused ? "Start" : "Pause";
		for (let e of this.root.querySelectorAll("[data-speed]")) e.setAttribute("aria-pressed", String(Number(e.dataset.speed) === this.speed));
		let r = this.$("open-brain");
		r.disabled = !this.unlocked, r.textContent = this.unlocked ? this.$("brain").hidden ? "See its brain" : "Hide its brain" : "Beat the AI to see its brain", r.setAttribute("aria-expanded", String(!this.$("brain").hidden));
		let i = t.history.slice(-24);
		this.$("history").hidden = this.race !== null || i.length === 0, this.$("history").setAttribute("aria-label", `Best distance in the last ${i.length} generations`), this.$("history").replaceChildren(...i.map((e) => {
			let t = document.createElement("i");
			return t.style.height = `${e * 100}%`, t.classList.toggle("lap", e >= 1), t;
		}));
	}
	showStats(e) {
		[
			"a",
			"b",
			"c"
		].forEach((t, n) => {
			let [r, i] = e[n];
			for (let [e, n] of [[`label-${t}`, r], [`value-${t}`, i]]) {
				let t = this.$(e);
				t.textContent !== n && (t.textContent = n);
			}
		});
	}
	resize() {
		let e = Math.min(2, devicePixelRatio), t = this.$("canvas");
		t.width = Math.round(t.clientWidth * e), t.height = Math.round(t.clientHeight * e);
		let n = this.$("brain-canvas");
		n.width = Math.round(n.clientWidth * e), n.height = Math.round(X * e), this.paintBackground(), this.paint();
	}
	paintBackground() {
		let e = this.$("canvas");
		this.background.width = e.width, this.background.height = e.height;
		let t = this.background.getContext("2d");
		t.scale(e.width / this.world.width, e.height / this.world.height), function(e, t) {
			e.lineJoin = "round", e.lineCap = "round", O(e, t.points, !0), e.strokeStyle = D, e.lineWidth = 72, e.stroke(), e.strokeStyle = E, e.lineWidth = 68, e.stroke(), e.strokeStyle = "rgba(255, 255, 255, 0.1)", e.lineWidth = 2, e.lineCap = "butt", e.setLineDash([14, 18]), e.stroke(), e.setLineDash([]);
			let [n, r] = t.points;
			e.save(), e.translate(n.x, n.y), e.rotate(Math.atan2(r.y - n.y, r.x - n.x));
			for (let t = 0; t < 8; t++) for (let n = 0; n < 2; n++) e.fillStyle = (t + n) % 2 ? "#0a0b0f" : "#f2f2f0", e.fillRect((n - 1) * 8.5, t * 8.5 - 34, 8.5, 8.5);
			e.restore();
		}(t, this.track);
	}
	paint() {
		let e = this.$("canvas");
		if (e.width === 0 || e.height === 0) return;
		let t = e.getContext("2d"), { evolution: n, race: r, mode: i } = this;
		t.setTransform(1, 0, 0, 1, 0, 0), t.clearRect(0, 0, e.width, e.height), t.globalAlpha = i === "drawing" ? .15 : 1, t.drawImage(this.background, 0, 0), t.globalAlpha = 1, t.scale(e.width / this.world.width, e.height / this.world.height);
		let a = Math.min(1.5, Math.max(1, .75 * this.world.width / e.clientWidth));
		if (i === "drawing") {
			let e = this.sketch;
			e.length !== 0 && (t.lineJoin = "round", t.lineCap = "round", O(t, e, !1), t.strokeStyle = "rgba(255, 90, 60, 0.25)", t.lineWidth = 68, t.stroke(), t.strokeStyle = C, t.lineWidth = 3, t.stroke(), t.fillStyle = "#f2f2f0", t.beginPath(), t.arc(e[0].x, e[0].y, 8, 0, Math.PI * 2), t.fill());
		} else if (r) {
			A(t, r.rival, r.trails.rival, "AI", !1, a), A(t, r.player, r.trails.player, "YOU", !0, a), i === "countdown" && (this.$("headline").textContent = String(Math.max(1, Math.ceil(this.countdown))));
			let e = Math.max(0, Math.min(1, r.player.progress / this.track.points.length));
			this.showStats([
				["Your time", Q(r.player.time)],
				["To beat", Q(r.champion.time)],
				["Lap", `${Math.floor(e * 100)}%`]
			]);
		} else (function(e, t, n) {
			e.strokeStyle = C, e.lineWidth = 2;
			for (let { x: r, y: i, generation: a } of t) {
				let t = .5 * (1 - (n - a) / ne);
				t <= 0 || (e.globalAlpha = t, e.beginPath(), e.moveTo(r - 4, i - 4), e.lineTo(r + 4, i + 4), e.moveTo(r + 4, i - 4), e.lineTo(r - 4, i + 4), e.stroke());
			}
			e.globalAlpha = 1;
		})(t, this.marks, n.generation), function(e, t, n, r) {
			{
				let r = t.track, i = n.car;
				e.lineWidth = 1.5;
				for (let t of h) {
					let n = i.angle + t, a = b(r, i.x, i.y, n), o = i.x + Math.cos(n) * a, s = i.y + Math.sin(n) * a;
					e.strokeStyle = "rgba(255, 90, 60, 0.45)", e.beginPath(), e.moveTo(i.x, i.y), e.lineTo(o, s), e.stroke(), e.fillStyle = C, e.beginPath(), e.arc(o, s, 3, 0, Math.PI * 2), e.fill();
				}
			}
			for (let i of t.drivers) i !== n && i.state !== "crashed" && (e.globalAlpha = i.state === "finished" ? .25 : .6, k(e, i.car, w, r));
			e.globalAlpha = 1, k(e, n.car, C, r * 1.15);
		}(t, n, n.leader, a), this.showStats([
			["Generation", String(n.generation)],
			["Still driving", `${n.driving} / 100`],
			["Best lap", n.champion ? Q(n.champion.time) : "none yet"]
		]);
		this.paintBrain();
	}
	paintBrain() {
		if (this.$("brain").hidden) return;
		let e = this.$("brain-canvas");
		if (e.width === 0) return;
		let t = e.getContext("2d"), n = e.height / X;
		t.setTransform(n, 0, 0, n, 0, 0);
		let { genome: r, activity: i } = this.race ? {
			genome: this.race.champion.genome,
			activity: this.race.activity
		} : this.evolution.leader;
		{
			let a = t, o = e.width / n, s = X, c = r, l = i, u = [
				{
					count: 6,
					x: 82,
					values: l.inputs
				},
				{
					count: 6,
					x: o / 2,
					values: l.hidden
				},
				{
					count: 2,
					x: o - 82,
					values: l.outputs
				}
			], d = (e, t) => s * (t + .5) / e;
			a.clearRect(0, 0, o, s);
			let f = 0;
			for (let e = 0; e < 2; e++) {
				let t = u[e], n = u[e + 1];
				for (let e = 0; e < n.count; e++) {
					for (let r = 0; r < t.count; r++) {
						let i = c[f++];
						a.globalAlpha = .12 + .88 * Math.min(1, Math.abs(i * t.values[r])), a.strokeStyle = i > 0 ? C : T, a.lineWidth = Math.min(5, .5 + Math.abs(i)), a.beginPath(), a.moveTo(t.x, d(t.count, r)), a.lineTo(n.x, d(n.count, e)), a.stroke();
					}
					f++;
				}
			}
			a.font = "12px ui-monospace, monospace", a.textBaseline = "middle", u.forEach((e, t) => {
				for (let n = 0; n < e.count; n++) {
					let r = e.values[n], i = d(e.count, n);
					a.globalAlpha = 1, a.fillStyle = "#0a0b0f", a.beginPath(), a.arc(e.x, i, 9, 0, Math.PI * 2), a.fill(), a.globalAlpha = Math.min(1, Math.abs(r)), a.fillStyle = r >= 0 ? C : T, a.fill(), a.globalAlpha = 1, a.strokeStyle = w, a.lineWidth = 1.5, a.stroke(), a.fillStyle = w, t === 0 ? (a.textAlign = "right", a.fillText(re[n], e.x - 16, i)) : t === 2 && (a.textAlign = "left", a.fillText(j[n], e.x + 16, i));
				}
			});
		}
	}
};
customElements.get("outlap-game") || customElements.define("outlap-game", t);
export { t as OutlapGame };
