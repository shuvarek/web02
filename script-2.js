(() => {
  const svgNS = "http://www.w3.org/2000/svg";
  const CX = 250, CY = 250, R = 180;
  const GX0 = 470, GX1 = 950, GW = GX1 - GX0;
  const WINDOW = 720;
  const BASE_SPEED = 60;
  const ARC_R = 64;
  const PEAK_Y = CY - R;
  const MEASURE_Y = 58;

  const el = (id) => document.getElementById(id);
  const arcPhi = el("arcPhi"), phiLabel = el("phiLabel");
  const radiusA = el("radiusA"), radiusB = el("radiusB");
  const pointA = el("pointA"), pointB = el("pointB");
  const labelA = el("labelA"), labelB = el("labelB");
  const connectorA = el("connectorA"), connectorB = el("connectorB");
  const waveA = el("waveA"), waveB = el("waveB");
  const graphA = el("graphA"), graphB = el("graphB");
  const peakLineA = el("peakLineA"), peakLineB = el("peakLineB");
  const peakA = el("peakA"), peakB = el("peakB");
  const measure = el("measure"), measureLabel = el("measureLabel");
  const ticksGroup = el("ticks");
  const animate = el("animate");
  const speed = el("speed"), speedOut = el("speedOut");
  const phi = el("phi"), phiOut = el("phiOut");
  const angleOut = el("angleOut"), sinAOut = el("sinAOut"), sinBOut = el("sinBOut");
  const sinBLabel = el("sinBLabel");

  const deg = new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 0 });
  const num1 = new Intl.NumberFormat("pl-PL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const num2 = new Intl.NumberFormat("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const ticks = [];
  for (let i = 0; i < 10; i++) {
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

  const state = { theta: 720, phi: 90, dir: -1, running: false, speed: 1, last: null };

  const norm = (a) => ((a % 360) + 360) % 360;
  const sinDeg = (a) => Math.sin((a * Math.PI) / 180);
  const cosDeg = (a) => Math.cos((a * Math.PI) / 180);

  function wavePath(offset) {
    const start = state.theta - WINDOW;
    const steps = 480;
    let d = "";
    for (let i = 0; i <= steps; i++) {
      const x = GX0 + (i / steps) * GW;
      const y = CY - R * sinDeg(start + (i / steps) * WINDOW + offset);
      d += (i === 0 ? "M" : "L") + x.toFixed(2) + " " + y.toFixed(2);
    }
    return d;
  }

  function renderTicks() {
    const start = state.theta - WINDOW;
    const first = Math.ceil(start / 90);
    const last = Math.floor(state.theta / 90);
    let idx = 0;
    for (let k = first; k <= last && idx < ticks.length; k++, idx++) {
      const a = k * 90;
      const x = GX0 + ((a - start) / WINDOW) * GW;
      const tick = ticks[idx];
      tick.line.setAttribute("x1", x);
      tick.line.setAttribute("x2", x);
      tick.text.setAttribute("x", x);
      tick.text.textContent = `${deg.format(a)}°`;
      tick.line.style.display = "";
      tick.text.style.display = "";
    }
    for (; idx < ticks.length; idx++) {
      ticks[idx].line.style.display = "none";
      ticks[idx].text.style.display = "none";
    }
  }

  function renderMeasure() {
    const t = state.theta;
    const start = t - WINDOW;
    const px = (a) => GX0 + ((a - start) / WINDOW) * GW;
    const kA = state.dir < 0 ? Math.floor((t - 450) / 360) : Math.floor((t - 90) / 360);
    const xAA = 90 + 360 * kA;
    const xBB = xAA - state.dir * state.phi;
    const show = state.phi >= 0.05;
    const items = [peakLineA, peakLineB, peakA, peakB, measure, measureLabel];
    for (const item of items) item.style.display = show ? "" : "none";
    if (!show) return;
    const xa = px(xAA);
    const xb = px(xBB);
    peakLineA.setAttribute("x1", xa);
    peakLineA.setAttribute("x2", xa);
    peakLineA.setAttribute("y1", PEAK_Y);
    peakLineA.setAttribute("y2", CY + R + 8);
    peakLineB.setAttribute("x1", xb);
    peakLineB.setAttribute("x2", xb);
    peakLineB.setAttribute("y1", PEAK_Y);
    peakLineB.setAttribute("y2", CY + R + 8);
    peakA.setAttribute("cx", xa);
    peakA.setAttribute("cy", PEAK_Y);
    peakB.setAttribute("cx", xb);
    peakB.setAttribute("cy", PEAK_Y);
    measure.setAttribute("x1", xb);
    measure.setAttribute("x2", xa);
    measure.setAttribute("y1", MEASURE_Y);
    measure.setAttribute("y2", MEASURE_Y);
    measureLabel.setAttribute("x", (xa + xb) / 2);
    measureLabel.setAttribute("y", 44);
    measureLabel.textContent = `φ = ${deg.format(state.phi)}°`;
  }

  function render() {
    const t = state.theta;
    const n = norm(t);
    const angleB = t + state.dir * state.phi;

    const ax = CX + R * cosDeg(t), ay = CY - R * sinDeg(t);
    const bx = CX + R * cosDeg(angleB), by = CY - R * sinDeg(angleB);
    pointA.setAttribute("cx", ax);
    pointA.setAttribute("cy", ay);
    pointB.setAttribute("cx", bx);
    pointB.setAttribute("cy", by);
    radiusA.setAttribute("x2", ax);
    radiusA.setAttribute("y2", ay);
    radiusB.setAttribute("x2", bx);
    radiusB.setAttribute("y2", by);
    labelA.setAttribute("x", CX + (R + 22) * cosDeg(t));
    labelA.setAttribute("y", CY - (R + 22) * sinDeg(t));
    labelB.setAttribute("x", CX + (R + 22) * cosDeg(angleB));
    labelB.setAttribute("y", CY - (R + 22) * sinDeg(angleB));

    if (state.phi < 0.05) {
      arcPhi.setAttribute("d", "");
    } else {
      const large = state.phi > 180 ? 1 : 0;
      const sweep = state.dir > 0 ? 0 : 1;
      const x1 = CX + ARC_R * cosDeg(t), y1 = CY - ARC_R * sinDeg(t);
      const x2 = CX + ARC_R * cosDeg(angleB), y2 = CY - ARC_R * sinDeg(angleB);
      arcPhi.setAttribute("d", `M ${x1} ${y1} A ${ARC_R} ${ARC_R} 0 ${large} ${sweep} ${x2} ${y2}`);
    }
    const mid = t + (state.dir * state.phi) / 2;
    phiLabel.setAttribute("x", CX + (ARC_R + 24) * cosDeg(mid));
    phiLabel.setAttribute("y", CY - (ARC_R + 24) * sinDeg(mid));

    const ayG = CY - R * sinDeg(t);
    const byG = CY - R * sinDeg(angleB);
    graphA.setAttribute("cx", GX1);
    graphA.setAttribute("cy", ayG);
    graphB.setAttribute("cx", GX1);
    graphB.setAttribute("cy", byG);
    connectorA.setAttribute("x1", ax);
    connectorA.setAttribute("y1", ay);
    connectorA.setAttribute("x2", GX1);
    connectorA.setAttribute("y2", ayG);
    connectorB.setAttribute("x1", bx);
    connectorB.setAttribute("y1", by);
    connectorB.setAttribute("x2", GX1);
    connectorB.setAttribute("y2", byG);

    waveA.setAttribute("d", wavePath(0));
    waveB.setAttribute("d", wavePath(state.dir * state.phi));

    renderTicks();
    renderMeasure();

    angleOut.textContent = `${deg.format(n)}° (${num2.format((n * Math.PI) / 180)} rad)`;
    phiOut.textContent = `${deg.format(state.phi)}° (${num2.format((state.phi * Math.PI) / 180)} rad)`;
    sinAOut.textContent = num2.format(sinDeg(t));
    sinBOut.textContent = num2.format(sinDeg(angleB));
    sinBLabel.textContent = state.dir > 0 ? "sin(θ + φ)" : "sin(θ − φ)";
  }

  function frame(time) {
    if (state.last === null) state.last = time;
    const dt = Math.min((time - state.last) / 1000, 0.1);
    state.last = time;
    if (state.running) state.theta += BASE_SPEED * state.speed * dt;
    render();
    requestAnimationFrame(frame);
  }

  animate.addEventListener("change", () => {
    state.running = animate.checked;
  });

  speed.addEventListener("input", () => {
    state.speed = parseFloat(speed.value);
    speedOut.textContent = `${num1.format(state.speed)}×`;
  });

  phi.addEventListener("input", () => {
    state.phi = parseFloat(phi.value);
    render();
  });

  document.querySelectorAll(".preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.phi = parseFloat(btn.dataset.phi);
      phi.value = btn.dataset.phi;
      render();
    });
  });

  document.querySelectorAll("input[name='load']").forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) {
        state.dir = input.value === "cap" ? 1 : -1;
        render();
      }
    });
  });

  render();
  requestAnimationFrame(frame);
})();
