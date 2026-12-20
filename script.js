(() => {
  const svgNS = "http://www.w3.org/2000/svg";
  const CX = 250, CY = 250, R = 180;
  const GX0 = 470, GX1 = 950, GW = GX1 - GX0;
  const WINDOW = 360;
  const BASE_SPEED = 60;

  const el = (id) => document.getElementById(id);
  const arc = el("arc"), radius = el("radius"), circlePoint = el("circlePoint");
  const connector = el("connector"), wave = el("wave"), graphPoint = el("graphPoint");
  const sinLabel = el("sinLabel"), ticksGroup = el("ticks");
  const toggle = el("toggle"), speed = el("speed"), speedOut = el("speedOut");
  const angleOut = el("angleOut"), sinOut = el("sinOut");

  const deg = new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 0 });
  const num1 = new Intl.NumberFormat("pl-PL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const num2 = new Intl.NumberFormat("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const ticks = [];
  for (let i = 0; i < 7; i++) {
    const line = document.createElementNS(svgNS, "line");
    line.setAttribute("class", "grid-line");
    line.setAttribute("y1", CY - R - 8);
    line.setAttribute("y2", CY + R + 8);
    const text = document.createElementNS(svgNS, "text");
    text.setAttribute("class", "tick-label");
    text.setAttribute("y", CY + R + 30);
    text.setAttribute("text-anchor", "middle");
    ticksGroup.append(line, text);
    ticks.push({ line, text });
  }

  const state = { theta: 0, running: true, speed: 1, last: null };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    state.running = false;
    toggle.textContent = "Wznów";
  }

  const norm = (a) => ((a % 360) + 360) % 360;
  const sinDeg = (a) => Math.sin(a * Math.PI / 180);

  function render() {
    const t = state.theta;
    const n = norm(t);
    const s = sinDeg(t);
    const c = Math.cos(t * Math.PI / 180);

    const px = CX + R * c;
    const py = CY - R * s;
    circlePoint.setAttribute("cx", px);
    circlePoint.setAttribute("cy", py);
    radius.setAttribute("x2", px);
    radius.setAttribute("y2", py);

    if (n < 0.05) {
      arc.setAttribute("d", "");
    } else {
      const ar = 38;
      const large = n > 180 ? 1 : 0;
      const ax = CX + ar * c;
      const ay = CY - ar * s;
      arc.setAttribute("d", `M ${CX + ar} ${CY} A ${ar} ${ar} 0 ${large} 0 ${ax} ${ay}`);
    }

    const gy = CY - R * s;
    graphPoint.setAttribute("cx", GX1);
    graphPoint.setAttribute("cy", gy);
    connector.setAttribute("x1", px);
    connector.setAttribute("y1", py);
    connector.setAttribute("x2", GX1);
    connector.setAttribute("y2", gy);
    sinLabel.setAttribute("x", GX1 - 14);
    sinLabel.setAttribute("y", gy - 14);
    sinLabel.textContent = `sin(θ) = ${num2.format(s)}`;

    const start = t - WINDOW;
    const steps = 240;
    let d = "";
    for (let i = 0; i <= steps; i++) {
      const x = GX0 + (i / steps) * GW;
      const y = CY - R * sinDeg(start + (i / steps) * WINDOW);
      d += (i === 0 ? "M" : "L") + x.toFixed(2) + " " + y.toFixed(2);
    }
    wave.setAttribute("d", d);

    const first = Math.ceil(start / 90);
    const last = Math.floor(t / 90);
    let idx = 0;
    for (let k = first; k <= last && idx < ticks.length; k++, idx++) {
      const a = k * 90;
      const x = GX0 + ((a - start) / WINDOW) * GW;
      const tick = ticks[idx];
      tick.line.setAttribute("x1", x);
      tick.line.setAttribute("x2", x);
      tick.text.setAttribute("x", x);
      tick.text.textContent = `${deg.format(norm(a))}°`;
      tick.line.style.display = "";
      tick.text.style.display = "";
    }
    for (; idx < ticks.length; idx++) {
      ticks[idx].line.style.display = "none";
      ticks[idx].text.style.display = "none";
    }

    angleOut.textContent = `${deg.format(n)}° (${num2.format(n * Math.PI / 180)} rad)`;
    sinOut.textContent = num2.format(s);
  }

  function frame(time) {
    if (state.last === null) state.last = time;
    const dt = Math.min((time - state.last) / 1000, 0.1);
    state.last = time;
    if (state.running) state.theta += BASE_SPEED * state.speed * dt;
    render();
    requestAnimationFrame(frame);
  }

  toggle.addEventListener("click", () => {
    state.running = !state.running;
    toggle.textContent = state.running ? "Pauza" : "Wznów";
  });

  speed.addEventListener("input", () => {
    state.speed = parseFloat(speed.value);
    speedOut.textContent = `${num1.format(state.speed)}×`;
  });

  render();
  requestAnimationFrame(frame);
})();
