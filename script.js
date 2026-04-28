/* =============================================================
   LLM vs Chatbot — Motion & Interaction Controllers
   ============================================================= */

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- Nav toggle ---------- */
(() => {
  const nav = $(".site-nav");
  const toggle = $(".nav-toggle");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
})();

/* ---------- Active nav link ---------- */
(() => {
  const current = window.location.pathname.split("/").pop() || "index.html";
  $$(".site-nav a").forEach((link) => {
    const target = link.getAttribute("href");
    if (target === current) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });
})();

/* ---------- Scroll progress bar ---------- */
(() => {
  const bar = $(".scroll-progress");
  if (!bar) return;
  const update = () => {
    const h = document.documentElement;
    const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight) || 0;
    bar.style.width = (scrolled * 100).toFixed(2) + "%";
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
})();

/* ---------- Chapter rail ---------- */
(() => {
  const rail = $(".chapter-rail");
  if (!rail) return;
  const current = window.location.pathname.split("/").pop() || "index.html";
  $$("a", rail).forEach((a) => {
    if (a.getAttribute("href") === current) a.classList.add("active");
  });
  // Reveal after short delay
  setTimeout(() => rail.classList.add("visible"), 400);
})();

/* ---------- Page curtain (enter fade-out) ---------- */
(() => {
  const curtain = $(".page-curtain");
  if (!curtain) return;
  // Start covered, fade out
  curtain.classList.add("in");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => curtain.classList.remove("in"));
  });
  // On link click, fade in before navigate
  $$("a[href]").forEach((a) => {
    const href = a.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto")) return;
    if (a.getAttribute("target") === "_blank") return;
    a.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      curtain.classList.add("in");
      setTimeout(() => {
        window.location.href = href;
      }, 180);
    });
  });
})();

/* ---------- Reveal-on-scroll primitives ---------- */
(() => {
  if (prefersReduced) {
    $$(".reveal, .mask-reveal").forEach((el) => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );
  $$(".reveal, .mask-reveal").forEach((el) => io.observe(el));
})();

/* ---------- Table reveal ---------- */
(() => {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.25 }
  );
  $$(".table-wrap").forEach((el) => io.observe(el));
})();

/* ---------- Magnetic nav cards ---------- */
(() => {
  if (prefersReduced) return;
  $$(".nav-card").forEach((card) => {
    let rafId = null;
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
      const y = (e.clientY - rect.top - rect.height / 2) / rect.height;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        card.style.transform = `translate3d(${x * 6}px, ${y * 6}px, 0)`;
      });
    });
    card.addEventListener("mouseleave", () => {
      cancelAnimationFrame(rafId);
      card.style.transform = "";
    });
  });
})();

/* ---------- Chatbot with typing animation ---------- */
(() => {
  const chatForm = $("[data-chat-form]");
  const chatInput = $("[data-chat-input]");
  const chatMessages = $("[data-chat-messages]");
  const promptButtons = $$("[data-prompt]");
  if (!chatMessages) return;

  const answers = [
    {
      keywords: ["what is an llm", "definition", "large language model", "large language models"],
      answer:
        "Large language models (LLMs) are deep learning models built with transformer architectures that can understand and generate human-like text. Because they are trained on very large datasets, they can support article writing, summarisation, conversation, tagging and other language tasks at scale.",
    },
    {
      keywords: ["relationship", "chatbots and llms", "llm and chatbot", "llms and chatbots"],
      answer:
        "An LLM provides language ability, while a chatbot turns that ability into a system that people can actually use. Users do not interact with a raw model. They interact with a designed system built around the model.",
    },
    {
      keywords: ["similar llms", "different chatbots", "product goals", "memory", "tools", "search", "knowledge", "instructions"],
      answer:
        "Similar LLMs can become different chatbots because they are shaped around different product goals. Often, they come from a combination of post-training, memory design, connected knowledge, instructions, tools, and product strategy.",
    },
    {
      keywords: ["different", "difference", "how are chatbots different", "chatbots different from llms", "structural"],
      answer:
        "The key distinction is structural: the LLM is the core model, while the chatbot is the interface that allows people to interact with the model through text or voice. This means that not every chatbot is an LLM, and not every LLM is a chatbot.",
    },
    {
      keywords: ["privacy", "data governance", "conversation data", "sensitive information"],
      answer:
        "Users frequently share personal, sensitive, or proprietary information during interactions with chatbots. Key concerns include how conversation data is stored, whether it is used for further model training, and whether it could be inadvertently surfaced in responses to other users.",
    },
    {
      keywords: ["copyright", "intellectual property", "consent", "attribution", "compensation"],
      answer:
        "LLMs are trained on large-scale datasets that often include copyrighted material. Content creators have raised legitimate concerns about their work being used to train commercial models without consent, attribution, or compensation.",
    },
    {
      keywords: ["misinformation", "synthetic media", "fake content", "deepfakes"],
      answer:
        "Generative AI has dramatically lowered the cost and skill threshold for producing convincing fake content, including fabricated news articles, synthetic images, and deepfakes. It is becoming increasingly difficult to distinguish reliable information from AI-generated narratives.",
    },
    {
      keywords: ["main risks", "risks", "controversies", "hallucination", "bias"],
      answer:
        "Major issues include misinformation, bias, copyright, data governance and platform dependency. One fundamental risk is hallucination — text that appears fluent and confident but is factually incorrect.",
    },
    {
      keywords: ["digital media", "why does this topic matter", "topic matter"],
      answer:
        "This topic matters because generative AI is already affecting how information is produced, distributed and consumed — in news production, content analysis, digital marketing and social media research.",
    },
    {
      keywords: ["how do llms work", "transformer", "attention", "training"],
      answer:
        "The core technology of LLMs is the Transformer architecture, in which the Attention mechanism is most important. Training begins with self-supervised pre-training on massive datasets, followed by instruction tuning and human preference alignment.",
    },
  ];
  const fallback =
    "This demo chatbot only answers based on the course report content.";

  const findAnswer = (q) => {
    const n = q.trim().toLowerCase().replace(/\s+/g, " ");
    return (
      answers.find((it) => it.keywords.some((k) => n.includes(k)))?.answer ||
      fallback
    );
  };

  const addUser = (text) => {
    const el = document.createElement("div");
    el.className = "message user";
    el.textContent = text;
    chatMessages.appendChild(el);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  const addBotTyped = (text) => {
    const el = document.createElement("div");
    el.className = "message bot typing";
    chatMessages.appendChild(el);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    if (prefersReduced) {
      el.textContent = text;
      el.classList.remove("typing");
      return;
    }

    let i = 0;
    const speed = 14; // ms per char
    const step = () => {
      if (i >= text.length) {
        el.classList.remove("typing");
        return;
      }
      // Chunk by 2-3 chars to feel more token-like
      const chunk = Math.min(2 + Math.floor(Math.random() * 2), text.length - i);
      el.textContent = text.slice(0, i + chunk);
      i += chunk;
      chatMessages.scrollTop = chatMessages.scrollHeight;
      setTimeout(step, speed + Math.random() * 20);
    };
    step();
  };

  const submit = (q) => {
    const t = q.trim();
    if (!t) return;
    addUser(t);
    setTimeout(() => addBotTyped(findAnswer(t)), 280);
  };

  if (chatForm && chatInput) {
    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      submit(chatInput.value);
      chatInput.value = "";
      chatInput.focus();
    });
  }
  promptButtons.forEach((b) =>
    b.addEventListener("click", () => submit(b.dataset.prompt || b.textContent || ""))
  );
})();

/* ---------- Part 1: Canvas Scrollytelling (4 evolution stages) ---------- */
(() => {
  const canvas = $(".scrolly-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const container = canvas.closest(".scrolly");
  const steps = $$(".scrolly-step", container);
  const captionStage = $(".caption-stage");
  const captionName = $(".caption-name");
  const progressBars = $$(".scrolly-progress span");

  const STAGE_NAMES = ["Statistical NLP", "Neural LM", "Transformer / PLM", "LLM Emergence"];
  const N = 180; // particle count

  let DPR = Math.min(window.devicePixelRatio || 1, 2);
  let W = 0, H = 0;
  const particles = [];
  // particle state: x, y, tx, ty, r, alpha
  for (let i = 0; i < N; i++) {
    particles.push({ x: 0, y: 0, tx: 0, ty: 0, r: 2, ta: 0.8, a: 0.8 });
  }

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    computeTargets(currentStage, stageFrac);
  };

  // Target position generators per stage
  const targets = {
    // Stage 0: Statistical NLP — scattered word dots on an implicit grid, sparse links
    stage0: (i) => {
      const cols = 12;
      const rows = Math.ceil(N / cols);
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cellW = W / (cols + 1);
      const cellH = H / (rows + 1);
      // Jitter
      const jx = ((i * 9301 + 49297) % 100 - 50) / 100 * cellW * 0.55;
      const jy = ((i * 3571 + 14983) % 100 - 50) / 100 * cellH * 0.55;
      return {
        x: cellW * (col + 1) + jx,
        y: cellH * (row + 1) + jy,
        r: 1.4,
        a: 0.55,
      };
    },
    // Stage 1: Neural LM — a small layered network (4 layers, nodes stacked vertically)
    stage1: (i) => {
      const layers = 5;
      const perLayer = Math.ceil(N / layers);
      const layer = Math.floor(i / perLayer);
      const idxInLayer = i % perLayer;
      const layerX = (W / (layers + 1)) * (layer + 1);
      const layerHeight = H * 0.72;
      const yTop = H * 0.14;
      const nodeY = yTop + (layerHeight / (perLayer - 1 || 1)) * idxInLayer;
      return { x: layerX, y: nodeY, r: 2.0, a: 0.85 };
    },
    // Stage 2: Transformer — nodes in a single horizontal row (tokens), thin attention arcs will draw via lines
    stage2: (i) => {
      const spacing = W / (N + 1);
      const baseY = H * 0.55;
      // Slight wave
      const wave = Math.sin((i / N) * Math.PI * 2) * 18;
      return { x: spacing * (i + 1), y: baseY + wave, r: 2.2, a: 0.9 };
    },
    // Stage 3: LLM emergence — dense cloud forming a soft orb
    stage3: (i) => {
      // Fibonacci-like circle distribution
      const cx = W / 2;
      const cy = H / 2;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      const radius = Math.sqrt((i + 1) / N) * Math.min(W, H) * 0.36;
      const theta = i * goldenAngle;
      return {
        x: cx + Math.cos(theta) * radius,
        y: cy + Math.sin(theta) * radius,
        r: 1.8 + (1 - i / N) * 0.6,
        a: 0.7 + (i / N) * 0.3,
      };
    },
  };

  let currentStage = 0;
  let stageFrac = 0; // 0..1 blend toward next
  let prevTargets = particles.map(() => ({ x: 0, y: 0, r: 2, a: 0.8 }));
  let nextTargets = particles.map(() => ({ x: 0, y: 0, r: 2, a: 0.8 }));

  const computeTargets = (stage, frac) => {
    const getTarget = (i, s) => {
      const fn = targets[`stage${Math.min(3, Math.max(0, s))}`];
      return fn(i);
    };
    for (let i = 0; i < N; i++) {
      const a = getTarget(i, stage);
      const b = getTarget(i, Math.min(3, stage + 1));
      particles[i].tx = lerp(a.x, b.x, frac);
      particles[i].ty = lerp(a.y, b.y, frac);
      particles[i].tr = lerp(a.r, b.r, frac);
      particles[i].ta = lerp(a.a, b.a, frac);
    }
  };

  // Initialize particle positions at stage 0
  const initParticles = () => {
    for (let i = 0; i < N; i++) {
      const t = targets.stage0(i);
      particles[i].x = t.x;
      particles[i].y = t.y;
      particles[i].tx = t.x;
      particles[i].ty = t.y;
      particles[i].r = t.r;
      particles[i].tr = t.r;
      particles[i].a = t.a;
      particles[i].ta = t.a;
    }
  };

  const draw = () => {
    ctx.clearRect(0, 0, W, H);

    // Lerp towards targets
    const ease = 0.09;
    for (let i = 0; i < N; i++) {
      const p = particles[i];
      p.x += (p.tx - p.x) * ease;
      p.y += (p.ty - p.y) * ease;
      p.r += ((p.tr || 2) - p.r) * ease;
      p.a += ((p.ta || 0.8) - p.a) * ease;
    }

    // Draw connections per stage (low-frequency)
    ctx.lineWidth = 1;

    if (currentStage === 0 && stageFrac < 0.5) {
      // Stage 0: sparse short links between nearby particles
      ctx.strokeStyle = "rgba(216, 230, 227, 0.15)";
      for (let i = 0; i < N; i++) {
        if (i % 3 !== 0) continue;
        const a = particles[i];
        const b = particles[(i + 1) % N];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 90) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    } else if ((currentStage === 1 && stageFrac < 0.5) || (currentStage === 0 && stageFrac >= 0.5)) {
      // Stage 1: layer connections
      ctx.strokeStyle = "rgba(216, 230, 227, 0.22)";
      const layers = 5;
      const perLayer = Math.ceil(N / layers);
      for (let i = 0; i < N; i++) {
        const layer = Math.floor(i / perLayer);
        if (layer >= layers - 1) continue;
        const a = particles[i];
        const nextIdx = (layer + 1) * perLayer + ((i * 3) % perLayer);
        const b = particles[Math.min(N - 1, nextIdx)];
        if (!b) continue;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if ((currentStage === 2 && stageFrac < 0.5) || (currentStage === 1 && stageFrac >= 0.5)) {
      // Stage 2: attention arcs (curves connecting selected pairs in the token row)
      ctx.strokeStyle = "rgba(216, 230, 227, 0.35)";
      for (let i = 0; i < N; i += 6) {
        const a = particles[i];
        const b = particles[Math.min(N - 1, i + 12 + (i % 9))];
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2 - Math.abs(b.x - a.x) * 0.45;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(mx, my, b.x, b.y);
        ctx.stroke();
      }
    } else {
      // Stage 3: emergent glow - radial gradient halo
      const cx = W / 2, cy = H / 2;
      const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.min(W, H) * 0.5);
      grad.addColorStop(0, "rgba(216, 230, 227, 0.20)");
      grad.addColorStop(0.5, "rgba(216, 230, 227, 0.06)");
      grad.addColorStop(1, "rgba(216, 230, 227, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    // Draw particles
    for (let i = 0; i < N; i++) {
      const p = particles[i];
      ctx.globalAlpha = p.a;
      ctx.fillStyle = "#d8e6e3";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    requestAnimationFrame(draw);
  };

  // Determine active step from scroll position
  const updateStage = () => {
    let activeIdx = 0;
    let frac = 0;
    const vh = window.innerHeight;
    const refY = vh * 0.5;
    for (let i = 0; i < steps.length; i++) {
      const rect = steps[i].getBoundingClientRect();
      const mid = rect.top + rect.height / 2;
      if (mid < refY) {
        activeIdx = i;
      }
    }
    // Fractional blend based on distance to next step
    if (activeIdx < steps.length - 1) {
      const curRect = steps[activeIdx].getBoundingClientRect();
      const nextRect = steps[activeIdx + 1].getBoundingClientRect();
      const curMid = curRect.top + curRect.height / 2;
      const nextMid = nextRect.top + nextRect.height / 2;
      const range = nextMid - curMid;
      if (range > 0) {
        frac = clamp((refY - curMid) / range, 0, 1);
      }
    }

    if (activeIdx !== currentStage || Math.abs(frac - stageFrac) > 0.02) {
      currentStage = activeIdx;
      stageFrac = frac;
      steps.forEach((s, i) => s.classList.toggle("active", i === activeIdx));
      if (captionStage) captionStage.textContent = `Stage ${activeIdx + 1} / 4`;
      if (captionName) captionName.textContent = STAGE_NAMES[activeIdx];
      progressBars.forEach((bar, i) => {
        let fill = 0;
        if (i < activeIdx) fill = 100;
        else if (i === activeIdx) fill = frac * 100;
        bar.style.setProperty("--fill", fill + "%");
      });
      computeTargets(activeIdx, frac);
    }
  };

  // Init
  initParticles();
  resize();
  updateStage();
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", updateStage, { passive: true });
  draw();
})();

/* ---------- Part 1: Attention demo ---------- */
(() => {
  const demo = $(".attention-demo");
  if (!demo) return;
  const sentence = $(".attention-sentence", demo);
  const svg = $(".attention-svg", demo);
  if (!sentence || !svg) return;

  // Example sentence with attention weights (0..1) — manually curated for pedagogy
  // Word "bank" has strong attention to "river" and "water"; "it" strong to "animal"; etc.
  const words = [
    { w: "The", attn: { the: 1 } },
    { w: "animal", attn: { the: 0.3, animal: 1, tired: 0.55, it: 0.9 } },
    { w: "did", attn: { animal: 0.3, did: 1 } },
    { w: "not", attn: { did: 0.4, not: 1 } },
    { w: "cross", attn: { not: 0.3, cross: 1, street: 0.7 } },
    { w: "the", attn: { the: 1 } },
    { w: "street", attn: { cross: 0.5, the: 0.4, street: 1 } },
    { w: "because", attn: { because: 1 } },
    { w: "it", attn: { it: 1, animal: 0.95, tired: 0.6 } },
    { w: "was", attn: { was: 1 } },
    { w: "too", attn: { too: 1, tired: 0.6 } },
    { w: "tired", attn: { tired: 1, animal: 0.65, it: 0.5 } },
  ];

  // Build word spans
  sentence.innerHTML = "";
  const spans = [];
  words.forEach((item, i) => {
    const span = document.createElement("span");
    span.className = "attention-word";
    span.textContent = item.w;
    span.dataset.idx = String(i);
    sentence.appendChild(span);
    spans.push(span);
  });

  const clearArcs = () => {
    svg.innerHTML = "";
    svg.classList.remove("visible");
  };

  const drawArcsFor = (idx) => {
    const source = words[idx];
    const sourceRect = spans[idx].getBoundingClientRect();
    const parentRect = demo.getBoundingClientRect();
    const sx = sourceRect.left - parentRect.left + sourceRect.width / 2;
    const sy = sourceRect.top - parentRect.top + sourceRect.height / 2;

    svg.setAttribute("viewBox", `0 0 ${demo.clientWidth} ${demo.clientHeight}`);
    svg.setAttribute("width", demo.clientWidth);
    svg.setAttribute("height", demo.clientHeight);
    svg.innerHTML = "";

    spans.forEach((span, j) => {
      if (j === idx) {
        span.classList.add("active");
        span.classList.remove("dim");
        span.classList.add("glow");
        return;
      }
      const w = words[j].w.toLowerCase();
      const weight = source.attn[w] || 0;
      if (weight > 0.15) {
        const r = span.getBoundingClientRect();
        const tx = r.left - parentRect.left + r.width / 2;
        const ty = r.top - parentRect.top + r.height / 2;
        const mx = (sx + tx) / 2;
        const my = (sy + ty) / 2 - 40 - weight * 30;
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", `M ${sx} ${sy} Q ${mx} ${my} ${tx} ${ty}`);
        path.setAttribute("stroke-width", String(0.5 + weight * 2.2));
        path.setAttribute("opacity", String(0.35 + weight * 0.5));
        svg.appendChild(path);
        span.classList.add("glow");
        span.classList.remove("dim");
      } else {
        span.classList.remove("glow");
        span.classList.add("dim");
      }
    });

    svg.classList.add("visible");
  };

  spans.forEach((span) => {
    span.addEventListener("mouseenter", () => {
      demo.classList.add("querying");
      drawArcsFor(Number(span.dataset.idx));
    });
  });
  sentence.addEventListener("mouseleave", () => {
    demo.classList.remove("querying");
    spans.forEach((s) => s.classList.remove("active", "glow", "dim"));
    clearArcs();
  });
  window.addEventListener("resize", () => {
    const active = spans.findIndex((s) => s.classList.contains("active"));
    if (active >= 0) drawArcsFor(active);
  });
})();

/* ---------- Part 1: Training steps progression ---------- */
(() => {
  const wrap = $(".training-steps");
  if (!wrap) return;
  const steps = $$(".training-step", wrap);
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          steps.forEach((s, i) => {
            setTimeout(() => s.classList.add("lit"), 200 + i * 400);
          });
          // Progress bar
          setTimeout(() => {
            wrap.style.setProperty("--train-progress", "80%");
          }, 300);
          io.unobserve(wrap);
        }
      });
    },
    { threshold: 0.4 }
  );
  io.observe(wrap);
})();

/* ---------- Part 2: Scene tabs (one person, three contexts) ---------- */
(() => {
  const tabs = $$(".scene-tab");
  const bubbles = $$(".scene-bubble");
  if (!tabs.length) return;
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.scene;
      tabs.forEach((t) => t.classList.toggle("active", t === tab));
      bubbles.forEach((b) => b.classList.toggle("active", b.dataset.scene === target));
    });
  });
})();

/* ---------- Part 2: Module assembly ---------- */
(() => {
  const picks = $$(".assembly-pick");
  const modules = $$(".assembly-module");
  const title = $(".assembly-info .info-name");
  const desc = $(".assembly-info .info-desc");
  const recipe = $(".assembly-recipe");
  if (!picks.length) return;

  const RECIPES = {
    ChatGPT: {
      desc: "A general-purpose workspace. Strong project and memory features, connected apps, and custom GPTs for workflow support.",
      modules: ["Memory", "Search", "Role", "Tools", "Goal"],
      emphasis: ["Memory", "Tools"],
    },
    Gemini: {
      desc: "An ecosystem-based assistant. Deep Google service integration, personalization, and research features.",
      modules: ["Memory", "Search", "Role", "Tools", "Goal"],
      emphasis: ["Search", "Tools"],
    },
    Claude: {
      desc: "A thinking-and-making assistant. Project context, structured outputs via Artifacts, and careful instructions.",
      modules: ["Memory", "Search", "Role", "Tools", "Goal"],
      emphasis: ["Role", "Tools"],
    },
    DeepSeek: {
      desc: "A reasoning-first assistant. Optimized for agent use and explicit chain-of-thought reasoning.",
      modules: ["Search", "Role", "Tools", "Goal"],
      emphasis: ["Goal", "Role"],
    },
  };

  const apply = (name) => {
    const r = RECIPES[name];
    if (!r) return;
    if (title) title.textContent = name;
    if (desc) desc.textContent = r.desc;
    modules.forEach((m) => {
      const mName = m.dataset.module;
      m.dataset.active = r.modules.includes(mName) ? "true" : "false";
    });
    if (recipe) {
      recipe.innerHTML = "";
      r.emphasis.forEach((e) => {
        const chip = document.createElement("span");
        chip.className = "recipe-chip";
        chip.textContent = "★ " + e;
        recipe.appendChild(chip);
      });
    }
  };

  picks.forEach((pick) => {
    pick.addEventListener("click", () => {
      picks.forEach((p) => p.classList.toggle("active", p === pick));
      apply(pick.dataset.bot);
    });
  });

  // Default
  const def = picks.find((p) => p.classList.contains("active")) || picks[0];
  if (def) apply(def.dataset.bot);
})();

/* ---------- Part 2: Radar chart ---------- */
(() => {
  const svg = $(".radar-svg");
  const picks = $$(".radar-pick");
  if (!svg || !picks.length) return;

  const DIMS = ["Memory", "Search", "Role", "Tools", "Goal"];
  const DATA = {
    ChatGPT: [0.9, 0.8, 0.85, 0.9, 0.75],
    Gemini: [0.75, 0.95, 0.7, 0.9, 0.7],
    Claude: [0.8, 0.7, 0.9, 0.85, 0.8],
    DeepSeek: [0.4, 0.6, 0.7, 0.65, 0.95],
  };

  const SIZE = 360;
  const CENTER = SIZE / 2;
  const MAX_R = SIZE * 0.36;

  svg.setAttribute("viewBox", `0 0 ${SIZE} ${SIZE}`);
  svg.innerHTML = "";
  const svgNS = "http://www.w3.org/2000/svg";

  // Rings
  for (let r = 1; r <= 4; r++) {
    const ring = document.createElementNS(svgNS, "circle");
    ring.setAttribute("cx", CENTER);
    ring.setAttribute("cy", CENTER);
    ring.setAttribute("r", (MAX_R * r) / 4);
    ring.setAttribute("class", "axis-ring");
    svg.appendChild(ring);
  }

  // Axes and labels
  const anglePer = (Math.PI * 2) / DIMS.length;
  const axisPoints = [];
  DIMS.forEach((d, i) => {
    const angle = i * anglePer - Math.PI / 2;
    const x = CENTER + Math.cos(angle) * MAX_R;
    const y = CENTER + Math.sin(angle) * MAX_R;
    axisPoints.push({ x, y, angle });
    const axis = document.createElementNS(svgNS, "line");
    axis.setAttribute("x1", CENTER);
    axis.setAttribute("y1", CENTER);
    axis.setAttribute("x2", x);
    axis.setAttribute("y2", y);
    axis.setAttribute("class", "axis");
    svg.appendChild(axis);

    const label = document.createElementNS(svgNS, "text");
    const lx = CENTER + Math.cos(angle) * (MAX_R + 22);
    const ly = CENTER + Math.sin(angle) * (MAX_R + 22);
    label.setAttribute("x", lx);
    label.setAttribute("y", ly);
    label.setAttribute("class", "label");
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("dominant-baseline", "middle");
    label.textContent = d;
    svg.appendChild(label);
  });

  // Shape polygon
  const shape = document.createElementNS(svgNS, "polygon");
  shape.setAttribute("class", "shape");
  svg.appendChild(shape);

  const computePoints = (values) =>
    values
      .map((v, i) => {
        const a = i * anglePer - Math.PI / 2;
        const x = CENTER + Math.cos(a) * MAX_R * v;
        const y = CENTER + Math.sin(a) * MAX_R * v;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

  const setActive = (name) => {
    const values = DATA[name];
    if (!values) return;
    shape.setAttribute("points", computePoints(values));
  };

  picks.forEach((pick) => {
    pick.addEventListener("click", () => {
      picks.forEach((p) => p.classList.toggle("active", p === pick));
      setActive(pick.dataset.bot);
    });
  });
  const def = picks.find((p) => p.classList.contains("active")) || picks[0];
  if (def) setActive(def.dataset.bot);
})();

/* ---------- Part 3: Flip cards ---------- */
(() => {
  $$(".flip-card").forEach((card) => {
    card.addEventListener("click", () => {
      card.classList.toggle("flipped");
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.classList.toggle("flipped");
      }
    });
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
  });
})();

/* ---------- Part 4: Sitemap path drawing ---------- */
(() => {
  const svg = $(".sitemap-svg");
  if (!svg) return;
  const path = $(".sitemap-path", svg);
  if (!path) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const len = path.getTotalLength();
          path.style.strokeDasharray = `${len}`;
          path.style.strokeDashoffset = `${len}`;
          void path.getBoundingClientRect();
          requestAnimationFrame(() => {
            path.style.transition = "stroke-dashoffset 2400ms cubic-bezier(0.22, 1, 0.36, 1)";
            path.style.strokeDashoffset = "0";
          });
          io.unobserve(svg);
        }
      });
    },
    { threshold: 0.3 }
  );
  io.observe(svg);
})();

/* ---------- Hook: Stacked layers (Introduction) ---------- */
(() => {
  const wrap = $(".hook-layers");
  if (!wrap) return;
  const enter = () => wrap.classList.add("expanded");
  const leave = () => wrap.classList.remove("expanded");
  wrap.addEventListener("mouseenter", enter);
  wrap.addEventListener("mouseleave", leave);
  wrap.addEventListener("focusin", enter);
  wrap.addEventListener("focusout", leave);
})();

/* ---------- Hook: Token generator (Part 1) ---------- */
(() => {
  const wrap = $(".hook-tokengen");
  if (!wrap) return;
  const output = $(".tokengen-output", wrap);
  const prompts = $$(".tokengen-prompt", wrap);
  const metaCount = $(".tokengen-count", wrap);

  const COMPLETIONS = {
    "The cat sat on the":
      [" mat"," beside"," the"," warm"," hearth"," and"," began"," to"," purr"," softly"," in"," the"," afternoon"," light."],
    "Once upon a time":
      [","," in"," a"," quiet"," village"," by"," the"," sea,"," a"," librarian"," discovered"," a"," book"," that"," wrote"," itself."],
    "In 2026, AI will":
      [" not"," replace"," writers,"," but"," the"," writers"," who"," use"," AI"," will"," replace"," those"," who"," do"," not."],
  };

  let cancel = null;

  const runCompletion = (prompt) => {
    if (cancel) { cancel(); cancel = null; }
    const tokens = COMPLETIONS[prompt] || [];
    output.textContent = prompt;
    let i = 0;
    let cancelled = false;
    cancel = () => { cancelled = true; };

    const step = () => {
      if (cancelled) return;
      if (i >= tokens.length) {
        if (metaCount) metaCount.textContent = `${tokens.length} tokens`;
        return;
      }
      const tok = tokens[i];
      const span = document.createElement("span");
      span.className = "tok";
      span.textContent = tok;
      output.appendChild(span);
      i++;
      if (metaCount) metaCount.textContent = `${i} token${i === 1 ? "" : "s"}`;
      const delay = 140 + Math.random() * 120;
      setTimeout(step, delay);
    };
    setTimeout(step, 200);
  };

  prompts.forEach((btn) => {
    btn.addEventListener("click", () => {
      prompts.forEach((p) => p.classList.toggle("active", p === btn));
      runCompletion(btn.dataset.prompt || btn.textContent);
    });
  });

  // Auto-run first prompt on viewport entry
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const first = prompts[0];
          if (first) {
            first.classList.add("active");
            runCompletion(first.dataset.prompt || first.textContent);
          }
          io.unobserve(wrap);
        }
      });
    },
    { threshold: 0.4 }
  );
  io.observe(wrap);
})();

/* ---------- Hook: LLM ⇄ Chatbot assembly (Part 2) ---------- */
(() => {
  const wrap = $(".hook-assembly");
  if (!wrap) return;
  const toggle = $(".asm-toggle", wrap);
  const label = $(".asm-label strong", wrap);
  const core = $(".asm-core", wrap);
  if (!toggle) return;

  let exploded = false;
  let autoTimer = null;

  const apply = (state) => {
    exploded = state;
    wrap.classList.toggle("exploded", exploded);
    toggle.textContent = exploded ? "Assemble" : "Disassemble";
    if (label) label.textContent = exploded ? "LLM + Modules" : "Chatbot";
    if (core) core.textContent = exploded ? "LLM" : "LLM";
  };

  toggle.addEventListener("click", () => {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    apply(!exploded);
  });

  // Auto-loop every 3.2s until user interacts
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !autoTimer) {
          autoTimer = setInterval(() => apply(!exploded), 3200);
          setTimeout(() => apply(true), 800);
        } else if (!entry.isIntersecting && autoTimer) {
          clearInterval(autoTimer);
          autoTimer = null;
        }
      });
    },
    { threshold: 0.3 }
  );
  io.observe(wrap);
  wrap.addEventListener("mouseenter", () => {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  });
})();

/* ---------- Hook: Hallucination generator (Part 3) ---------- */
(() => {
  const wrap = $(".hook-halluc");
  if (!wrap) return;
  const output = $(".halluc-output", wrap);
  const reveal = $(".halluc-reveal", wrap);
  const action = $(".halluc-action", wrap);
  if (!output || !action) return;

  const FAKES = [
    'According to Smith et al. (2024), 87.3% of LLM outputs contain hallucinated citations. Journal of AI Ethics, Vol. 42, pp. 156–172.',
    'A 2023 MIT study showed that 62% of ChatGPT medical answers referenced non-existent research papers. — New England Journal of Digital Medicine, Issue 18.',
    'Dr. Elena Patel of Stanford reported that GPT-4 invents 1 in every 4 legal case citations. Harvard Law Review, March 2025, p. 88.',
  ];
  let state = "idle"; // idle | typing | exposed
  let idx = 0;

  const typeFake = (text) => {
    output.classList.remove("exposed");
    output.textContent = "";
    reveal.classList.remove("visible");
    [...text].forEach((c, i) => {
      const span = document.createElement("span");
      span.className = "fake-char";
      span.textContent = c;
      span.style.animationDelay = `${i * 14}ms`;
      output.appendChild(span);
    });
    const totalMs = text.length * 14 + 300;
    state = "typing";
    action.textContent = "Generating…";
    action.disabled = true;
    setTimeout(() => {
      state = "generated";
      action.textContent = "Check the facts";
      action.disabled = false;
      action.classList.remove("warn-state");
    }, totalMs);
  };

  const expose = () => {
    output.classList.add("exposed");
    reveal.classList.add("visible");
    state = "exposed";
    action.textContent = "Generate another";
    action.classList.add("warn-state");
  };

  action.addEventListener("click", () => {
    if (state === "generated") {
      expose();
    } else if (state === "exposed" || state === "idle") {
      idx = (idx + 1) % FAKES.length;
      typeFake(FAKES[idx]);
    }
  });

  // Auto-run first fake on viewport entry
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && state === "idle") {
          typeFake(FAKES[0]);
          io.unobserve(wrap);
        }
      });
    },
    { threshold: 0.35 }
  );
  io.observe(wrap);
})();

/* ---------- Hook: References filter & full-list filter ---------- */
(() => {
  const hook = $(".hook-refs");
  const fullList = $(".refs-full");
  if (!hook && !fullList) return;

  const applyFilter = (filter) => {
    if (hook) {
      $$(".hook-refs-chip", hook).forEach((c) => c.classList.toggle("active", c.dataset.filter === filter));
      $$(".ref-preview-item", hook).forEach((item) => {
        const t = item.dataset.type;
        item.classList.toggle("hidden", filter !== "all" && t !== filter);
      });
    }
    if (fullList) {
      $$(".ref-row", fullList).forEach((row) => {
        const t = row.dataset.type;
        row.classList.toggle("hidden", filter !== "all" && t !== filter);
      });
      // Also hide the tools-band wrapper when filtering away from tools
      $$(".refs-tools-band", fullList).forEach((band) => {
        band.classList.toggle("hidden", filter !== "all" && filter !== "tools");
      });
    }
  };

  if (hook) {
    $$(".hook-refs-chip", hook).forEach((chip) => {
      chip.addEventListener("click", () => {
        applyFilter(chip.dataset.filter || "all");
      });
    });
  }

  applyFilter("all");
})();

/* ---------- References: expandable summaries ---------- */
(() => {
  $$(".refs-full .ref-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const row = btn.closest(".ref-row");
      if (!row) return;
      const expanded = row.classList.toggle("expanded");
      const label = btn.querySelector(".toggle-label");
      if (label) label.textContent = expanded ? "Collapse" : "Read more";
    });
  });
})();

/* ---------- References: video lazy-load on click ---------- */
(() => {
  $$(".ref-row[data-type='video']").forEach((row) => {
    const wrap = $(".video-wrap", row);
    const videoId = row.dataset.videoId;
    if (!wrap || !videoId) return;

    const play = () => {
      if (row.classList.contains("playing")) return;
      const iframe = document.createElement("iframe");
      iframe.className = "video-iframe";
      iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
      iframe.title = $(".ref-title", row)?.textContent || "Video";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      wrap.appendChild(iframe);
      row.classList.add("playing");
    };

    wrap.addEventListener("click", play);
    const btn = $(".video-play", wrap);
    if (btn) {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        play();
      });
    }
  });
})();
