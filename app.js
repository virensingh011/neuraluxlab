const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const store = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

const state = {
  user: store.get("afn-user", null),
  notes: store.get("afn-notes", []),
  savedResearch: store.get("afn-research", []),
  activeNoteId: null,
  selectedFinding: null,
  graphNodes: [],
  particles: [],
  simNodes: []
};

const researchCorpus = [
  {
    topic: "AI chip architecture",
    title: "Neuromorphic Matrix Scheduling",
    abstract: "A compute pattern that mimics sparse neural firing to reduce heat while increasing inference throughput.",
    tags: ["hardware", "AI", "edge"],
    score: 98
  },
  {
    topic: "quantum sensors",
    title: "Diamond Vacancy Sensor Arrays",
    abstract: "Nitrogen-vacancy centers can measure magnetic fields with extreme sensitivity for navigation and medical imaging.",
    tags: ["physics", "sensors", "materials"],
    score: 94
  },
  {
    topic: "robotics",
    title: "Tactile World Models",
    abstract: "Robots become more reliable when touch, force, and vision are fused into one predictive control loop.",
    tags: ["robotics", "control", "AI"],
    score: 92
  },
  {
    topic: "space systems",
    title: "Autonomous Swarm Orbiters",
    abstract: "Small satellites can coordinate as a distributed instrument, sharing sensing and compute across the swarm.",
    tags: ["space", "network", "autonomy"],
    score: 91
  },
  {
    topic: "biotech",
    title: "Protein Design Feedback Labs",
    abstract: "Closed-loop biology combines AI proposal, robotic testing, and rapid measurement to accelerate discovery.",
    tags: ["biology", "AI", "automation"],
    score: 90
  },
  {
    topic: "cybersecurity",
    title: "Zero Trust Runtime Graphs",
    abstract: "Security improves when every process, token, and data movement becomes a live graph with anomaly scoring.",
    tags: ["security", "graphs", "runtime"],
    score: 89
  },
  {
    topic: "clean energy",
    title: "Grid-Scale Battery Twins",
    abstract: "Digital twins can forecast degradation, optimize charging, and reduce risk in battery storage systems.",
    tags: ["energy", "simulation", "optimization"],
    score: 87
  },
  {
    topic: "human computer interaction",
    title: "Cognitive Load Adaptive Interfaces",
    abstract: "Interfaces can adjust density, pace, and feedback based on user attention and task complexity.",
    tags: ["HCI", "design", "systems"],
    score: 85
  }
];

const bootLines = [
  "ASTRAFORGE::kernel mounted in static browser mode",
  "identity layer ready for Viren Singh",
  "research matrix indexed with local knowledge corpus",
  "self-note vault linked to local browser storage",
  "adaptive simulator opened with particle engine",
  "GitHub Pages compatibility check passed"
];

function init() {
  bindAuth();
  bindNavigation();
  bindNotes();
  bindResearch();
  bindSimulator();
  renderAuthState();
  renderNotes();
  renderSavedResearch();
  updateMetrics();
  startClock();
  startFieldAnimation();
  startReactorAnimation();
  startGraphAnimation();
  startSimulator();
  bootConsole();
}

function bindAuth() {
  $("#loginForm").addEventListener("submit", event => {
    event.preventDefault();
    const username = $("#usernameInput").value.trim().toLowerCase();
    const password = $("#passwordInput").value;

    if ((username === "viren" || username === "viren singh") && password === "nexus2026") {
      state.user = { name: "Viren Singh", loginAt: Date.now() };
      store.set("afn-user", state.user);
      $("#authError").textContent = "";
      renderAuthState();
      addConsole("identity verified; welcome back, Viren Singh");
      return;
    }

    $("#authError").textContent = "Access denied. Use viren / nexus2026.";
    pulseElement($("#loginForm"));
  });

  $("#logoutButton").addEventListener("click", () => {
    state.user = null;
    store.set("afn-user", null);
    renderAuthState();
  });
}

function renderAuthState() {
  const loggedIn = Boolean(state.user);
  $("#authScreen").classList.toggle("is-hidden", loggedIn);
  $("#labScreen").classList.toggle("is-hidden", !loggedIn);
}

function bindNavigation() {
  $$(".rail-button").forEach(button => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });

  $$("[data-jump]").forEach(button => {
    button.addEventListener("click", () => setView(button.dataset.jump));
  });

  $("#pulseButton").addEventListener("click", () => {
    addConsole(randomConsoleLine());
    $("#syncScore").textContent = `${94 + Math.floor(Math.random() * 6)}%`;
    pulseElement($(".holo-panel"));
  });
}

function setView(viewName) {
  $$(".rail-button").forEach(button => button.classList.toggle("active", button.dataset.view === viewName));
  $$(".view").forEach(view => view.classList.toggle("active", view.id === `${viewName}View`));
  $("#labMode").textContent = viewName[0].toUpperCase() + viewName.slice(1);
}

function bindNotes() {
  $("#newNoteButton").addEventListener("click", () => {
    const note = {
      id: makeId(),
      title: "Untitled Lab Note",
      body: "",
      tag: "Idea",
      updated: Date.now()
    };
    state.notes.unshift(note);
    state.activeNoteId = note.id;
    saveNotes();
    renderNotes();
    loadNote(note.id);
  });

  $("#noteForm").addEventListener("submit", event => {
    event.preventDefault();
    const note = getActiveNote() || createFallbackNote();
    note.title = $("#noteTitle").value.trim() || "Untitled Lab Note";
    note.body = $("#noteBody").value.trim();
    note.tag = $("#noteTag").value;
    note.updated = Date.now();
    saveNotes();
    renderNotes();
    updateMetrics();
    addConsole(`note saved: ${note.title}`);
  });

  $("#deleteNoteButton").addEventListener("click", () => {
    if (!state.activeNoteId) return;
    state.notes = state.notes.filter(note => note.id !== state.activeNoteId);
    state.activeNoteId = state.notes[0]?.id || null;
    saveNotes();
    renderNotes();
    if (state.activeNoteId) loadNote(state.activeNoteId);
    else clearNoteEditor();
    updateMetrics();
  });
}

function createFallbackNote() {
  const note = { id: makeId(), title: "", body: "", tag: "Idea", updated: Date.now() };
  state.notes.unshift(note);
  state.activeNoteId = note.id;
  return note;
}

function getActiveNote() {
  return state.notes.find(note => note.id === state.activeNoteId);
}

function saveNotes() {
  store.set("afn-notes", state.notes);
}

function renderNotes() {
  const list = $("#notesList");
  list.innerHTML = "";

  if (!state.notes.length) {
    list.innerHTML = `<button class="note-item" type="button"><strong>No notes yet</strong><br><small>Create a self note to start the vault.</small></button>`;
    return;
  }

  state.notes.forEach(note => {
    const button = document.createElement("button");
    button.className = `note-item ${note.id === state.activeNoteId ? "active" : ""}`;
    button.type = "button";
    button.innerHTML = `<strong>${escapeHtml(note.title)}</strong><br><small>${note.tag} · ${formatDate(note.updated)}</small>`;
    button.addEventListener("click", () => loadNote(note.id));
    list.appendChild(button);
  });
}

function loadNote(id) {
  const note = state.notes.find(item => item.id === id);
  if (!note) return;
  state.activeNoteId = id;
  $("#noteTitle").value = note.title;
  $("#noteBody").value = note.body;
  $("#noteTag").value = note.tag;
  renderNotes();
}

function clearNoteEditor() {
  $("#noteTitle").value = "";
  $("#noteBody").value = "";
  $("#noteTag").value = "Idea";
}

function bindResearch() {
  const chips = ["AI chip architecture", "quantum sensors", "robotics", "space systems", "cybersecurity", "clean energy"];
  $("#topicChips").innerHTML = chips.map(topic => `<button class="chip" type="button">${topic}</button>`).join("");

  $$(".chip", $("#topicChips")).forEach(chip => {
    chip.addEventListener("click", () => {
      $("#researchInput").value = chip.textContent;
      runResearch();
    });
  });

  $("#runResearchButton").addEventListener("click", runResearch);
  $("#researchInput").addEventListener("keydown", event => {
    if (event.key === "Enter") runResearch();
  });

  $("#saveResearchButton").addEventListener("click", () => {
    if (!state.selectedFinding) {
      addConsole("research save skipped; select a finding first");
      return;
    }
    state.savedResearch.unshift({ ...state.selectedFinding, savedAt: Date.now() });
    state.savedResearch = uniqueBy(state.savedResearch, item => item.title).slice(0, 20);
    store.set("afn-research", state.savedResearch);
    renderSavedResearch();
    updateMetrics();
    addConsole(`finding saved: ${state.selectedFinding.title}`);
  });

  runResearch("AI chip architecture");
}

function runResearch(forcedQuery) {
  const query = (forcedQuery || $("#researchInput").value || "AI chip architecture").trim();
  $("#researchInput").value = query;
  const depth = Number($("#depthSlider").value);
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);

  const scored = researchCorpus
    .map(item => {
      const text = `${item.topic} ${item.title} ${item.abstract} ${item.tags.join(" ")}`.toLowerCase();
      const matches = terms.reduce((count, term) => count + (text.includes(term) ? 1 : 0), 0);
      return { ...item, relevance: item.score + matches * 18 + Math.random() * 8 };
    })
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, depth + 2);

  const synthetic = buildSyntheticFindings(query, depth);
  const results = uniqueBy([...scored, ...synthetic], item => item.title).slice(0, depth + 4);
  state.selectedFinding = results[0];
  renderResearchResults(results);
  buildGraph(results, query);
  addConsole(`research scan complete for "${query}" with ${results.length} findings`);
}

function buildSyntheticFindings(query, depth) {
  const patterns = [
    ["Systems Blueprint", "Converts a concept into modules, data streams, control loops, and measurable outcomes."],
    ["Prototype Roadmap", "Identifies the smallest high-signal demo that proves the core engineering idea."],
    ["Risk Ledger", "Scores uncertainty across data quality, cost, latency, safety, maintainability, and adoption."],
    ["Experiment Stack", "Defines hypotheses, variables, instrumentation, and repeatable test protocol."]
  ];
  return patterns.slice(0, depth).map((pattern, index) => ({
    topic: query,
    title: `${query} ${pattern[0]}`,
    abstract: pattern[1],
    tags: ["generated", "lab", `depth-${index + 1}`],
    score: 84 - index * 3,
    relevance: 88 - index
  }));
}

function renderResearchResults(results) {
  $("#resultList").innerHTML = "";
  results.forEach(item => {
    const card = document.createElement("article");
    card.className = "result-card";
    card.innerHTML = `
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.abstract)}</p>
      <small>${item.tags.map(escapeHtml).join(" · ")} · score ${Math.round(item.relevance || item.score)}</small>
      <br><button type="button">Select Finding</button>
    `;
    $("button", card).addEventListener("click", () => {
      state.selectedFinding = item;
      $$(".result-card").forEach(node => node.style.borderColor = "var(--line)");
      card.style.borderColor = "var(--green)";
      addConsole(`selected finding: ${item.title}`);
    });
    $("#resultList").appendChild(card);
  });
}

function renderSavedResearch() {
  const list = $("#savedResearchList");
  if (!state.savedResearch.length) {
    list.innerHTML = `<div class="saved-item"><strong>No saved findings</strong><br><small>Run research and save selected items.</small></div>`;
    return;
  }

  list.innerHTML = state.savedResearch
    .map(item => `<div class="saved-item"><strong>${escapeHtml(item.title)}</strong><br><small>${formatDate(item.savedAt)}</small></div>`)
    .join("");
}

function buildGraph(results, query) {
  const canvas = $("#graphCanvas");
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(600, rect.width * devicePixelRatio);
  canvas.height = Math.max(300, rect.height * devicePixelRatio);

  state.graphNodes = [
    { label: query, x: canvas.width / 2, y: canvas.height / 2, r: 18 * devicePixelRatio, root: true },
    ...results.flatMap((item, index) => {
      const angle = (Math.PI * 2 * index) / results.length;
      const radius = Math.min(canvas.width, canvas.height) * 0.28;
      return [
        {
          label: item.title.split(" ").slice(0, 3).join(" "),
          x: canvas.width / 2 + Math.cos(angle) * radius,
          y: canvas.height / 2 + Math.sin(angle) * radius,
          r: 9 * devicePixelRatio,
          phase: Math.random() * 10
        }
      ];
    })
  ];
}

function startGraphAnimation() {
  const canvas = $("#graphCanvas");
  const ctx = canvas.getContext("2d");
  function draw(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (state.graphNodes.length) {
      const root = state.graphNodes[0];
      state.graphNodes.slice(1).forEach(node => {
        const wobble = Math.sin(time / 700 + node.phase) * 4 * devicePixelRatio;
        node.x += Math.cos(time / 1200 + node.phase) * 0.16 * devicePixelRatio;
        node.y += Math.sin(time / 1300 + node.phase) * 0.16 * devicePixelRatio;
        drawLine(ctx, root.x, root.y, node.x, node.y, "rgba(93, 243, 187, 0.18)");
        drawNode(ctx, node.x, node.y + wobble, node.r, "#64d8ff", node.label);
      });
      drawNode(ctx, root.x, root.y, root.r, "#5df3bb", "QUERY");
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

function bindSimulator() {
  ["energyControl", "gravityControl", "complexityControl", "noiseControl"].forEach(id => {
    $(`#${id}`).addEventListener("input", syncSimNodes);
  });
  $("#randomizeButton").addEventListener("click", () => {
    $("#energyControl").value = randomInt(20, 100);
    $("#gravityControl").value = randomInt(0, 100);
    $("#complexityControl").value = randomInt(12, 80);
    $("#noiseControl").value = randomInt(0, 100);
    syncSimNodes();
    addConsole("simulator randomized; model topology shifted");
  });
}

function syncSimNodes() {
  const target = Number($("#complexityControl").value);
  while (state.simNodes.length < target) {
    state.simNodes.push({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.006,
      vy: (Math.random() - 0.5) * 0.006,
      hue: Math.random()
    });
  }
  state.simNodes = state.simNodes.slice(0, target);
}

function startSimulator() {
  syncSimNodes();
  const canvas = $("#simCanvas");
  const ctx = canvas.getContext("2d");

  function draw() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(700, rect.width * devicePixelRatio);
    canvas.height = Math.max(420, rect.height * devicePixelRatio);

    const energy = Number($("#energyControl").value) / 100;
    const gravity = Number($("#gravityControl").value) / 100;
    const noise = Number($("#noiseControl").value) / 100;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(1, 8, 7, 0.52)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    state.simNodes.forEach((node, index) => {
      const cx = 0.5 - node.x;
      const cy = 0.5 - node.y;
      node.vx += cx * gravity * 0.0006 + (Math.random() - 0.5) * noise * 0.0009;
      node.vy += cy * gravity * 0.0006 + (Math.random() - 0.5) * noise * 0.0009;
      node.vx *= 0.986;
      node.vy *= 0.986;
      node.x += node.vx * (0.4 + energy);
      node.y += node.vy * (0.4 + energy);

      if (node.x < 0 || node.x > 1) node.vx *= -1;
      if (node.y < 0 || node.y > 1) node.vy *= -1;
      node.x = clamp(node.x, 0, 1);
      node.y = clamp(node.y, 0, 1);

      for (let j = index + 1; j < state.simNodes.length; j++) {
        const other = state.simNodes[j];
        const dx = (node.x - other.x) * canvas.width;
        const dy = (node.y - other.y) * canvas.height;
        const dist = Math.hypot(dx, dy);
        if (dist < 150 * devicePixelRatio) {
          const alpha = 1 - dist / (150 * devicePixelRatio);
          drawLine(ctx, node.x * canvas.width, node.y * canvas.height, other.x * canvas.width, other.y * canvas.height, `rgba(93, 243, 187, ${alpha * 0.22})`);
        }
      }

      const color = node.hue > 0.66 ? "#ffd166" : node.hue > 0.33 ? "#64d8ff" : "#5df3bb";
      drawPoint(ctx, node.x * canvas.width, node.y * canvas.height, 3 + energy * 4, color);
    });

    const coherence = Math.round((1 - noise * 0.55 + gravity * 0.28) * 100);
    $("#metricLoad").textContent = `${Math.round((energy * 0.6 + state.simNodes.length / 120) * 100)}%`;
    $("#simStats").innerHTML = `
      <div class="stat-line"><span>Nodes</span><strong>${state.simNodes.length}</strong></div>
      <div class="stat-line"><span>Energy</span><strong>${Math.round(energy * 100)}%</strong></div>
      <div class="stat-line"><span>Coherence</span><strong>${clamp(coherence, 1, 100)}%</strong></div>
      <div class="stat-line"><span>Signals</span><strong>${Math.round(state.simNodes.length * energy * 4.7)}</strong></div>
    `;

    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
}

function startFieldAnimation() {
  const canvas = $("#fieldCanvas");
  const ctx = canvas.getContext("2d");
  const count = 92;
  state.particles = Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.0007,
    vy: (Math.random() - 0.5) * 0.0007,
    r: Math.random() * 1.8 + 0.5
  }));

  function draw() {
    canvas.width = innerWidth * devicePixelRatio;
    canvas.height = innerHeight * devicePixelRatio;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    state.particles.forEach((particle, index) => {
      particle.x = (particle.x + particle.vx + 1) % 1;
      particle.y = (particle.y + particle.vy + 1) % 1;
      const x = particle.x * canvas.width;
      const y = particle.y * canvas.height;
      drawPoint(ctx, x, y, particle.r * devicePixelRatio, "rgba(93, 243, 187, 0.6)");
      for (let j = index + 1; j < state.particles.length; j++) {
        const other = state.particles[j];
        const ox = other.x * canvas.width;
        const oy = other.y * canvas.height;
        const dist = Math.hypot(x - ox, y - oy);
        if (dist < 130 * devicePixelRatio) {
          drawLine(ctx, x, y, ox, oy, `rgba(100, 216, 255, ${(1 - dist / (130 * devicePixelRatio)) * 0.12})`);
        }
      }
    });
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

function startReactorAnimation() {
  const canvas = $("#reactorCanvas");
  const ctx = canvas.getContext("2d");
  function draw(time) {
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(650, rect.width * devicePixelRatio);
    canvas.height = Math.max(420, rect.height * devicePixelRatio);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(1, 8, 7, 0.34)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let ring = 0; ring < 8; ring++) {
      const radius = (44 + ring * 28 + Math.sin(time / 900 + ring) * 8) * devicePixelRatio;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.6, radius * 0.72, time / 2500 + ring * 0.34, 0, Math.PI * 2);
      ctx.strokeStyle = ring % 2 ? "rgba(100, 216, 255, 0.18)" : "rgba(93, 243, 187, 0.22)";
      ctx.lineWidth = devicePixelRatio;
      ctx.stroke();
    }

    for (let i = 0; i < 42; i++) {
      const angle = time / 800 + i * 0.46;
      const radius = (90 + Math.sin(time / 500 + i) * 50 + i * 2.2) * devicePixelRatio;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle * 1.23) * radius * 0.46;
      drawPoint(ctx, x, y, (2.2 + Math.sin(time / 200 + i)) * devicePixelRatio, i % 3 ? "#5df3bb" : "#ffd166");
    }

    const power = 72 + Math.sin(time / 700) * 9 + Math.cos(time / 1200) * 5;
    $("#reactorPower").textContent = `${power.toFixed(1)}%`;
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

function bootConsole() {
  bootLines.forEach((line, index) => {
    setTimeout(() => addConsole(line), index * 180);
  });
  setInterval(() => addConsole(randomConsoleLine()), 7000);
}

function addConsole(line) {
  const list = $("#consoleLines");
  if (!list) return;
  const item = document.createElement("div");
  item.className = "console-line";
  item.textContent = `[${new Date().toLocaleTimeString("en-IN", { hour12: false })}] ${line}`;
  list.appendChild(item);
  while (list.children.length > 9) list.removeChild(list.firstChild);
}

function randomConsoleLine() {
  const lines = [
    "mesh latency stabilized below 12ms",
    "source confidence recalibrated",
    "simulator particles rebalanced",
    "note vault checkpoint saved",
    "research graph rebuilt with weighted edges",
    "interface animation loop holding 60fps target",
    "local persistence heartbeat confirmed"
  ];
  return lines[Math.floor(Math.random() * lines.length)];
}

function updateMetrics() {
  $("#metricResearch").textContent = state.savedResearch.length;
  $("#metricNotes").textContent = state.notes.length;
  const opened = store.get("afn-open-count", 0) + 1;
  store.set("afn-open-count", opened);
  $("#metricStreak").textContent = opened;
}

function startClock() {
  const tick = () => {
    $("#clock").textContent = new Date().toLocaleTimeString("en-IN", { hour12: false });
  };
  tick();
  setInterval(tick, 1000);
}

function drawLine(ctx, x1, y1, x2, y2, color) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = devicePixelRatio;
  ctx.stroke();
}

function drawPoint(ctx, x, y, radius, color) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.fill();
  ctx.shadowBlur = 0;
}

function drawNode(ctx, x, y, radius, color, label) {
  drawPoint(ctx, x, y, radius, color);
  ctx.font = `${11 * devicePixelRatio}px JetBrains Mono, monospace`;
  ctx.fillStyle = "rgba(237, 253, 246, 0.78)";
  ctx.textAlign = "center";
  ctx.fillText(label, x, y + radius + 18 * devicePixelRatio);
}

function pulseElement(element) {
  element.animate(
    [
      { transform: "scale(1)", filter: "brightness(1)" },
      { transform: "scale(1.012)", filter: "brightness(1.24)" },
      { transform: "scale(1)", filter: "brightness(1)" }
    ],
    { duration: 320, easing: "ease-out" }
  );
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function formatDate(timestamp) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(timestamp));
}

function uniqueBy(items, getKey) {
  const seen = new Set();
  return items.filter(item => {
    const key = getKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `afn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

init();
