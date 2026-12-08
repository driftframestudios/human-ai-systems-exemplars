/* Adapted from Studio Rack Foundation 0.1.0, Session desk edition.
   A single in-memory plan supplies the six control views. */
(() => {
  "use strict";
  const catalogue = {
    frameworks: [
      {
        id: "kotter",
        name: "Kotter / Accelerators",
        components: [
          {
            id: "urgency",
            label: "Urgency",
            explanation:
              "Keeps the reason for movement available to the affected population",
          },
          {
            id: "coalition",
            label: "Coalition",
            explanation:
              "Connects standing, expertise, and authority across the initiative",
          },
          {
            id: "vision",
            label: "Vision",
            explanation:
              "Turns aspiration into a shared changed-work proposition",
          },
          {
            id: "broad-participation",
            label: "Broad participation",
            explanation: "Creates routes for contribution beyond the core team",
          },
          {
            id: "remove-barriers",
            label: "Remove barriers",
            explanation:
              "Makes friction, access, dependency, and recovery routes inspectable",
          },
          {
            id: "short-term-wins",
            label: "Short-term wins",
            explanation: "Produces bounded evidence that informs the next move",
          },
          {
            id: "sustain-acceleration",
            label: "Sustain acceleration",
            explanation: "Helps work survive handoffs and attention shifts",
          },
          {
            id: "anchor-in-culture",
            label: "Anchor in culture",
            explanation:
              "Carries provenance, vocabulary, and revision into ordinary practice",
          },
        ],
      },
      {
        id: "adkar",
        name: "ADKAR",
        components: [
          {
            id: "awareness",
            label: "Awareness",
            explanation: "Understanding why change is relevant",
          },
          {
            id: "desire",
            label: "Desire",
            explanation: "A meaningful route to participation",
          },
          {
            id: "knowledge",
            label: "Knowledge",
            explanation: "Information and learning needed to act",
          },
          {
            id: "ability",
            label: "Ability",
            explanation: "Conditions and practice needed to perform",
          },
          {
            id: "reinforcement",
            label: "Reinforcement",
            explanation: "Signals and supports that help practice persist",
          },
        ],
      },
    ],
    channels: [
      {
        id: "urgency",
        version: "1.0.0",
        label: "Urgency",
        description: "Why movement matters now",
        defaultParts: 12,
        minParts: 0,
        maxParts: 25,
      },
      {
        id: "coalition",
        version: "1.0.0",
        label: "Coalition",
        description: "Who can carry the work together",
        defaultParts: 10,
        minParts: 0,
        maxParts: 25,
      },
      {
        id: "vision",
        version: "1.0.0",
        label: "Vision",
        description: "What changed work should feel like",
        defaultParts: 12,
        minParts: 0,
        maxParts: 25,
      },
      {
        id: "broad-participation",
        version: "1.0.0",
        label: "Broad participation",
        description: "How more people can contribute",
        defaultParts: 14,
        minParts: 0,
        maxParts: 25,
      },
      {
        id: "remove-barriers",
        version: "1.0.0",
        label: "Remove barriers",
        description: "What blocks action or access",
        defaultParts: 14,
        minParts: 0,
        maxParts: 25,
      },
      {
        id: "short-term-wins",
        version: "1.0.0",
        label: "Short-term wins",
        description: "What creates credible early learning",
        defaultParts: 12,
        minParts: 0,
        maxParts: 25,
      },
      {
        id: "sustain-acceleration",
        version: "1.0.0",
        label: "Sustain acceleration",
        description: "How handoffs survive attention shifts",
        defaultParts: 13,
        minParts: 0,
        maxParts: 25,
      },
      {
        id: "anchor-in-culture",
        version: "1.0.0",
        label: "Anchor in culture",
        description: "How practice becomes ordinary",
        defaultParts: 13,
        minParts: 0,
        maxParts: 25,
      },
    ],
  };
  const root = document.querySelector("[data-studio-rack]");
  const $ = (s) => root.querySelector(s),
    $$ = (s) => [...root.querySelectorAll(s)];
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const esc = (x) =>
    String(x).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const money = (c) =>
    c === null
      ? "Rate needed"
      : new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(c / 100);
  const time = (m) =>
    `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
  const cents = (raw) =>
    raw === ""
      ? null
      : /^\d+(?:\.\d{1,2})?$/.test(raw) && Number(raw) <= 10000
        ? Math.round(Number(raw) * 100)
        : NaN;
  const amount = (n) => (n / 100).toFixed(2);
  const whole = (raw, max) =>
    /^\d+$/.test(raw) && Number(raw) <= max ? Number(raw) : null;
  const qualityDefs = [
    {
      id: "sigma",
      label: "Sigma attention",
      low: "1σ",
      high: "6σ",
      min: 1,
      max: 6,
      step: 0.5,
    },
    {
      id: "quality",
      label: "Quality",
      low: "Focused",
      high: "Thorough",
      min: 0,
      max: 4,
      step: 1,
    },
    {
      id: "urgency",
      label: "Urgency",
      low: "Steady",
      high: "Immediate",
      min: 0,
      max: 4,
      step: 1,
    },
    {
      id: "compliance",
      label: "Review demand",
      low: "Routine",
      high: "Formal",
      min: 0,
      max: 4,
      step: 1,
    },
    {
      id: "training",
      label: "Training",
      low: "Little practice",
      high: "Rehearsed",
      min: 0,
      max: 4,
      step: 1,
    },
    {
      id: "fidelity",
      label: "Fidelity",
      low: "Sketch",
      high: "Working detail",
      min: 0,
      max: 4,
      step: 1,
    },
  ];
  const concepts = [
    ["acceptance-criteria", "Acceptance criteria"],
    ["risk-based-testing", "Risk-based testing"],
    ["independent-review", "Independent review"],
    ["data-model-quality", "Data quality"],
    ["accessibility", "Accessibility"],
    ["security-privacy", "Security and privacy"],
    ["release-readiness", "Release readiness"],
    ["observability", "Observability"],
    ["reconciliation-replay", "Reconciliation and replay"],
    ["post-release-learning", "Post-release learning"],
  ];
  const associations = {
    kotter: [
      ["urgency"],
      ["coalition"],
      ["vision"],
      ["broad-participation"],
      ["remove-barriers"],
      ["short-term-wins"],
      ["sustain-acceleration"],
      ["anchor-in-culture"],
    ],
    adkar: [
      ["urgency", "vision"],
      ["coalition", "broad-participation"],
      ["short-term-wins"],
      ["remove-barriers", "sustain-acceleration"],
      ["anchor-in-culture"],
    ],
  };
  const lenses = {
    people: { framework: "adkar", levels: [12, 16, 18, 25, 22, 14, 12, 16] },
    executive: { framework: "kotter", levels: [22, 16, 24, 12, 13, 20, 10, 8] },
    quality: { framework: "adkar", levels: [14, 16, 19, 14, 25, 20, 16, 24] },
  };
  const levelNames = ["Low", "Light", "Balanced", "High", "Full"];
  function qualityValue(raw, id) {
    const d = qualityDefs.find((x) => x.id === id),
      v = Number(raw[id]);
    return raw[id] !== "" &&
      Number.isFinite(v) &&
      v >= d.min &&
      v <= d.max &&
      Math.abs((v - d.min) / d.step - Math.round((v - d.min) / d.step)) < 1e-8
      ? v
      : null;
  }
  function requiredChecks(raw) {
    const q = Object.fromEntries(
      qualityDefs.map((d) => [d.id, qualityValue(raw, d.id)]),
    );
    if (Object.values(q).some((v) => v === null)) return new Map();
    const required = new Map();
    const add = (ids, cue) =>
      ids.forEach((id) =>
        required.set(id, [required.get(id), cue].filter(Boolean).join(" ")),
      );
    if (q.sigma < 2.5)
      add(
        ["risk-based-testing", "reconciliation-replay"],
        "Raise Sigma to 2.5σ.",
      );
    if (q.quality === 0)
      add(["acceptance-criteria", "risk-based-testing"], "Raise Quality.");
    if (q.urgency >= 3)
      add(
        ["independent-review", "release-readiness", "observability"],
        "Lower Urgency to Balanced.",
      );
    if (q.training <= 1)
      add(
        ["accessibility", "post-release-learning"],
        "Raise Training to Balanced.",
      );
    if (q.compliance >= 3)
      add(
        ["security-privacy", "independent-review"],
        "Review demand above Balanced keeps this check selected.",
      );
    return required;
  }
  function arrangeQuality(raw) {
    if (qualityDefs.some((d) => qualityValue(raw, d.id) === null)) return;
    const q = Object.fromEntries(
      qualityDefs.map((d) => [d.id, Number(raw[d.id])]),
    );
    const set = new Set([
      "acceptance-criteria",
      "release-readiness",
      "reconciliation-replay",
    ]);
    if (q.quality >= 2 || q.sigma >= 4) set.add("risk-based-testing");
    if (q.quality >= 3 || q.compliance >= 2) set.add("independent-review");
    if (q.compliance >= 3) set.add("security-privacy");
    if (q.fidelity >= 3) set.add("data-model-quality");
    if (q.training >= 2) set.add("accessibility");
    if (q.training >= 3) set.add("post-release-learning");
    if (q.urgency >= 3) set.add("observability");
    for (const id of requiredChecks(raw).keys()) set.add(id);
    raw.included = [...set];
  }
  function initial() {
    const quality = {
      sigma: "3",
      quality: "2",
      urgency: "1",
      compliance: "1",
      training: "2",
      fidelity: "2",
      included: [],
    };
    arrangeQuality(quality);
    return {
      revision: 1,
      people: [
        {
          id: "facilitator-1",
          name: "Facilitator 1",
          role: "Facilitator",
          rate: "125.50",
          funded: 480,
        },
        {
          id: "engineer-1",
          name: "Engineer 1",
          role: "Engineer",
          rate: "95.00",
          funded: 480,
        },
        {
          id: "reviewer-1",
          name: "Reviewer 1",
          role: "Reviewer",
          rate: "110.00",
          funded: 360,
        },
      ],
      plans: [
        { id: "context", name: "Context workshop" },
        { id: "recovery", name: "Recovery rehearsal" },
      ],
      sessions: [
        {
          id: "s1",
          planId: "context",
          minutes: 90,
          period: 0,
          week: 0,
          participants: ["facilitator-1", "engineer-1"],
          funding: "funded",
          status: "active",
        },
        {
          id: "s2",
          planId: "context",
          minutes: 60,
          period: 1,
          week: 0,
          participants: ["facilitator-1", "reviewer-1"],
          funding: "funded",
          status: "active",
        },
        {
          id: "s3",
          planId: "recovery",
          minutes: 45,
          period: 1,
          week: 1,
          participants: ["engineer-1", "reviewer-1"],
          funding: "extra",
          status: "active",
        },
        {
          id: "s4",
          planId: "recovery",
          minutes: 60,
          period: 2,
          week: 0,
          participants: ["reviewer-1"],
          funding: "extra",
          status: "paused",
        },
      ],
      change: Object.fromEntries(
        catalogue.channels.map((c, i) => [
          c.id,
          String(lenses.people.levels[i]),
        ]),
      ),
      quality,
    };
  }
  let accepted = initial(),
    history = [],
    sessionDrafts = new Map(),
    rateDrafts = new Map(),
    changeDraft = clone(accepted.change),
    qualityDraft = clone(accepted.quality);
  const state = {
    view: "desk",
    selectedSession: "s1",
    selectedPerson: "facilitator-1",
    editorOpen: true,
    planScope: "all",
    periodScope: null,
    framework: "adkar",
    lens: "people",
    activeChange: "awareness",
    activeQuality: "sigma",
    editorEpoch: 1,
    lastSpread: null,
  };
  let controller = null,
    mountEpoch = 0,
    nextRecord = 5,
    lastInvoker = null,
    lastQualityPadKey = "",
    lastFramework = "",
    activeGestures = new Map(),
    lastReceipt =
      "READY · Select a control. Exact values and accepted history remain separate.";
  const angles = new Map();
  const sessionsFor = (pid) =>
    accepted.sessions.filter((s) => s.planId === pid);
  const session = () =>
    accepted.sessions.find((s) => s.id === state.selectedSession) ||
    accepted.sessions[0];
  const person = () =>
    accepted.people.find((p) => p.id === state.selectedPerson) ||
    accepted.people[0];
  const plan = (id) => accepted.plans.find((p) => p.id === id);
  const ordinal = (s) =>
    sessionsFor(s.planId).findIndex((x) => x.id === s.id) + 1;
  const sessionName = (s) =>
    `${plan(s.planId)?.name || "Working session"} · ${String(ordinal(s)).padStart(2, "0")}`;
  const baseSession = (s) => ({
    hours: String(Math.floor(s.minutes / 60)),
    minutes: String(s.minutes % 60),
    period: String(s.period),
    week: String(s.week),
    funding: s.funding,
    status: s.status,
  });
  function draftSession(id = state.selectedSession) {
    if (!sessionDrafts.has(id)) {
      const s = accepted.sessions.find((s) => s.id === id);
      if (s) sessionDrafts.set(id, baseSession(s));
    }
    return sessionDrafts.get(id);
  }
  function draftRate(id = state.selectedPerson) {
    if (!rateDrafts.has(id))
      rateDrafts.set(id, {
        raw: accepted.people.find((p) => p.id === id)?.rate ?? "",
      });
    return rateDrafts.get(id);
  }
  function duration(raw = draftSession()) {
    const h = whole(raw?.hours ?? "", 24),
      m = whole(raw?.minutes ?? "", 59);
    return h === null || m === null || h * 60 + m > 1440 ? null : h * 60 + m;
  }
  function valueOf(s, minutes = s.minutes) {
    let known = 0,
      missing = 0;
    for (const id of s.participants) {
      const r = cents(accepted.people.find((p) => p.id === id).rate);
      if (r === null || !Number.isFinite(r)) missing++;
      else known += Math.round((minutes * r) / 60);
    }
    return { known, missing };
  }
  function announce(text) {
    lastReceipt = text;
    const el = $("[data-receipt]");
    el.textContent = text;
  }
  function lease(el) {
    return el?.isConnected &&
      !el.closest("[hidden]") &&
      !el.disabled &&
      controller
      ? `${mountEpoch}:${state.editorEpoch}:${state.view}:${state.selectedSession}:${state.selectedPerson}`
      : null;
  }
  function binding(el) {
    return el.dataset.dial === "rate"
      ? {
          kind: "rate",
          part: el.dataset.part,
          step: Number(el.dataset.step),
          raw: draftRate().raw,
        }
      : el.dataset.dial === "time"
        ? {
            kind: "time",
            part: el.dataset.part,
            raw: draftSession()[el.dataset.part],
          }
        : null;
  }
  function writeBinding(el, value, token) {
    if (!token || lease(el) !== token) return false;
    const b = binding(el);
    if (!b) return false;
    if (b.kind === "rate") draftRate().raw = String(value);
    else draftSession()[b.part] = String(value);
    syncQuantities();
    syncReadings();
    return true;
  }
  function releaseGesture(el, restore = false) {
    const g = activeGestures.get(el);
    if (!g) return;
    activeGestures.delete(el);
    delete el.parentElement.dataset.dragging;
    if (restore && lease(el) === g.token) {
      writeBinding(el, g.raw, g.token);
      angles.set(el.id, g.initialAngle);
    }
    if (el.hasPointerCapture?.(g.pointerId)) {
      try {
        el.releasePointerCapture(g.pointerId);
      } catch {}
    }
    syncQuantities();
  }
  function releaseAll(restore = false) {
    for (const el of [...activeGestures.keys()]) releaseGesture(el, restore);
  }
  function commit(label, mutate) {
    releaseAll();
    const before = clone(accepted),
      next = clone(accepted);
    mutate(next);
    if (JSON.stringify(next) === JSON.stringify(before)) {
      announce(
        `UNCHANGED · ${label}; the accepted plan already has that state.`,
      );
      return false;
    }
    history.push({ label, before });
    next.revision = accepted.revision + 1;
    accepted = next;
    announce(
      `SAVED ${String(accepted.revision).padStart(3, "0")} · ${label}. Undo is available.`,
    );
    syncAll();
    return true;
  }
  function applySession() {
    const raw = draftSession(),
      m = duration(raw);
    if (m === null || m < 1) {
      $("#session-error").textContent =
        "Enter whole hours and minutes totaling 1 minute to 24 hours. The current raw entries remain available.";
      syncQuantities();
      const target = $("[data-exact=time][data-part=minutes]");
      if (target && !target.closest("[hidden]")) target.focus();
      announce(
        "REPAIR · Complete the session duration; other proposal fields remain intact.",
      );
      return false;
    }
    const id = state.selectedSession;
    commit(`Applied ${sessionName(session())}`, (next) => {
      const s = next.sessions.find((s) => s.id === id);
      Object.assign(s, {
        minutes: m,
        period: Number(raw.period),
        week: Number(raw.week),
        funding: raw.funding,
        status: raw.status,
      });
    });
    sessionDrafts.set(
      id,
      baseSession(accepted.sessions.find((s) => s.id === id)),
    );
    $("#session-error").textContent = "";
    syncAll();
    return true;
  }
  function cancelSession() {
    releaseAll();
    sessionDrafts.set(state.selectedSession, baseSession(session()));
    $("#session-error").textContent = "";
    syncAll();
    announce(
      "RESTORED · Session proposal matches the accepted values. Earlier accepted additions remain available.",
    );
  }
  function applyRate() {
    const raw = draftRate().raw,
      n = cents(raw);
    if (Number.isNaN(n)) {
      syncQuantities();
      announce(
        "REPAIR · Enter an hourly amount from 0 to 10000 with up to two decimal places, or retain a blank rate.",
      );
      return false;
    }
    const id = state.selectedPerson;
    commit(
      `Applied ${person().name}’s hourly rate`,
      (next) =>
        (next.people.find((p) => p.id === id).rate =
          n === null ? "" : amount(n)),
    );
    rateDrafts.set(id, { raw: accepted.people.find((p) => p.id === id).rate });
    syncAll();
    return true;
  }
  function cancelRate() {
    releaseAll();
    rateDrafts.set(state.selectedPerson, { raw: person().rate });
    syncAll();
    announce("RESTORED · The hourly-rate proposal matches its accepted value.");
  }
  function historyUndo() {
    if (!history.length) return;
    releaseAll();
    const dirtyS = new Set(
      [...sessionDrafts]
        .filter(([id, r]) => {
          const s = accepted.sessions.find((s) => s.id === id);
          return s && JSON.stringify(r) !== JSON.stringify(baseSession(s));
        })
        .map(([id]) => id),
    );
    const dirtyR = new Set(
      [...rateDrafts]
        .filter(
          ([id, r]) => r.raw !== accepted.people.find((p) => p.id === id)?.rate,
        )
        .map(([id]) => id),
    );
    const dirtyC =
        JSON.stringify(changeDraft) !== JSON.stringify(accepted.change),
      dirtyQ =
        JSON.stringify(qualityDraft) !== JSON.stringify(accepted.quality);
    const record = history.pop(),
      revision = accepted.revision + 1;
    accepted = clone(record.before);
    accepted.revision = revision;
    state.editorEpoch++;
    for (const s of accepted.sessions)
      if (!dirtyS.has(s.id)) sessionDrafts.set(s.id, baseSession(s));
    for (const p of accepted.people)
      if (!dirtyR.has(p.id)) rateDrafts.set(p.id, { raw: p.rate });
    if (!dirtyC) changeDraft = clone(accepted.change);
    if (!dirtyQ) qualityDraft = clone(accepted.quality);
    if (!accepted.sessions.some((s) => s.id === state.selectedSession))
      state.selectedSession = accepted.sessions[0].id;
    if (
      state.planScope !== "all" &&
      !accepted.plans.some((p) => p.id === state.planScope)
    )
      state.planScope = "all";
    syncAll();
    announce(
      `UNDO ${String(revision).padStart(3, "0")} · Reversed “${record.label}”. Other unfinished raw entries remain available.`,
    );
  }
  function stepButton(action, part, direction, label, ordinary = false) {
    return `<button type="button" class="step ${ordinary ? "ordinary" : ""}" data-action="${action}" data-part="${part}" data-direction="${direction}" aria-label="${esc(label)}"><span aria-hidden="true">${direction < 0 ? "−" : "+"}</span></button>`;
  }
  function timeGroup(prefix, part) {
    const label = part === "hours" ? "Hours" : "Minutes";
    return `<div class="quantity-group ${part}"><label for="${prefix}-${part}-exact">${label}</label><div class="quantity-adjust"><div class="dial" data-unit="${part}"><span class="face" aria-hidden="true"></span><span class="pointer" aria-hidden="true"></span><input type="range" data-dial="time" data-part="${part}" id="${prefix}-${part}-dial" min="0" max="${part === "hours" ? 24 : 59}" step="1" value="0" aria-label="${label} dial" aria-describedby="${prefix}-${part}-hint"></div><div class="stepper"><input type="text" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="16" id="${prefix}-${part}-exact" data-exact="time" data-part="${part}" aria-describedby="${prefix}-${part}-hint">${stepButton("step-time", part, -1, `Decrease duration by one ${part === "hours" ? "hour" : "minute"}`)}${stepButton("step-time", part, 1, `Increase duration by one ${part === "hours" ? "hour" : "minute"}`)}</div></div><p class="hint" id="${prefix}-${part}-hint">${part === "hours" ? "0–24 hours" : "0–59 minutes"} / exact or turn</p></div>`;
  }
  function durationModule(prefix, profile = "compact") {
    return `<div class="module" data-duration-module><div class="module-head"><span class="label">Time per person,<br>per session</span><span class="pill">${profile === "main" ? "MAIN REFERENCE" : "COMPACT STUDY / DEV"}</span></div><output class="readout" for="${prefix}-hours-exact ${prefix}-minutes-exact" data-duration-reading><span><strong data-hours-reading>01</strong><small>hours</small></span><span><strong data-minutes-reading>30</strong><small>minutes</small></span></output><div class="duration-groups ${profile === "main" ? "duration-main" : ""}">${timeGroup(prefix, "hours")}${timeGroup(prefix, "minutes")}</div><p class="small light-quiet" style="margin-top:12px" data-duration-projection></p><p class="feedback" data-time-feedback></p></div>`;
  }
  function rateModule(prefix, compact = false) {
    return `<div class="module-head"><div><p class="label">Hourly rate / person proposal</p><h3 data-rate-person style="margin-top:6px">Facilitator 1</h3></div><span class="pill">${compact ? "64 / 56 px" : "96 / 76 px"}</span></div><div class="field"><label for="${prefix}-person">Inspect person</label><select id="${prefix}-person" data-select-person></select></div><div class="rate-dials">${[10, 5].map((step, i) => `<div class="rate-dial-group ${i ? "fine" : ""} ${compact ? "compact" : ""}"><span class="label">${i ? "Fine" : "Coarse"} · $${step}</span><div class="dial"><span class="face" aria-hidden="true"></span><span class="pointer" aria-hidden="true"></span><input type="range" id="${prefix}-dial-${step}" data-dial="rate" data-part="rate" data-step="${step}" min="-1" max="1" step="1" value="0" aria-label="${i ? "Fine" : "Coarse"} hourly rate, ${step} dollar increments" aria-describedby="${prefix}-rate-hint"></div></div>`).join("")}</div><div class="field rate-exact"><label for="${prefix}-rate">Exact USD / hour</label><input type="text" inputmode="decimal" autocomplete="off" maxlength="24" spellcheck="false" id="${prefix}-rate" data-exact="rate" aria-describedby="${prefix}-rate-hint"></div><div class="rate-steps">${stepButton("step-rate", "rate", -1, "Decrease hourly rate by one dollar", !compact)}${stepButton("step-rate", "rate", 1, "Increase hourly rate by one dollar", !compact)}</div><output class="readout rate-reading" for="${prefix}-rate" data-rate-reading><span><strong>$125.50</strong><small>USD per hour / proposal</small></span></output><p class="hint" id="${prefix}-rate-hint">Turn a dial or use its arrow keys. $10 / $5 detents preserve cents; the pair steps $1.</p><p class="feedback" data-rate-feedback></p><div class="editor-actions"><button class="btn primary" type="button" data-action="apply-rate">Apply rate</button><button class="btn ghost" type="button" data-action="cancel-rate">Cancel edits</button></div>`;
  }
  function buildSessionEditor() {
    const el = document.createElement("div");
    el.className = "session-editor";
    el.id = "session-editor";
    el.innerHTML = `<form id="session-form" novalidate><div class="editor-bar"><div class="current"><p class="label">Session proposal</p><h3 data-editor-title style="margin-top:4px"></h3></div><div class="actions"><button class="btn primary" type="submit">Apply session</button><button class="btn ghost" type="button" data-action="close-editor">Close</button></div></div><div class="session-form-grid"><div>${durationModule("session")}</div><div class="under-controls"><div class="module"><div class="module-head"><h3>Working sessions</h3><button class="btn" type="button" data-action="add-current-session">+ Add session</button></div><p class="small light-quiet">Numbered pads inspect occurrences; duration stays with the selected session.</p><div class="occurrence-rail" data-occurrence-rail></div><div class="split-fields"><div class="field"><label for="session-period">Named period</label><select id="session-period" data-session-field="period">${[0, 1, 2].map((i) => `<option value="${i}">Sprint ${String(i + 1).padStart(2, "0")}</option>`).join("")}</select></div><div class="field"><label for="session-week">Subdivision</label><select id="session-week" data-session-field="week"><option value="0">Week 1</option><option value="1">Week 2</option></select></div></div><div style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn remove" type="button" data-action="remove-current-session">Remove session</button></div></div><fieldset class="module" style="margin:0"><legend class="small">Funding / proposed</legend><div class="pad-options"><label class="choice-pad"><input type="radio" name="funding" value="funded" data-session-field="funding"><span><strong>Within funded time</strong>Uses the included-work scope</span></label><label class="choice-pad"><input type="radio" name="funding" value="extra" data-session-field="funding"><span><strong>Extra investment</strong>Retains its separate scope</span></label></div></fieldset><fieldset class="module" style="margin:0"><legend class="small">Status / proposed</legend><div class="pad-options"><label class="choice-pad"><input type="radio" name="session-status" value="active" data-session-field="status"><span><strong>Active</strong>Available for planned work</span></label><label class="choice-pad"><input type="radio" name="session-status" value="paused" data-session-field="status"><span><strong>Paused</strong>Planned time and value stay</span></label></div></fieldset></div></div><p class="feedback" id="session-error" role="alert"></p><div class="editor-actions"><button class="btn primary" type="submit">Apply session</button><button class="btn ghost" type="button" data-action="cancel-session">Cancel edits</button><span class="small light-quiet" data-session-dirty></span></div></form>`;
    return el;
  }
  const editor = buildSessionEditor();
  $("#desk-rate").innerHTML = rateModule("desk-rate", true);
  $("[data-atlas]").innerHTML =
    `<div class="specimen"><div class="title-row"><h3>01 / Main duration reference</h3></div>${durationModule("atlas-main", "main")}<p class="caption">96px Hours / 76px Minutes. Size, label and peach/paper surfaces carry the hierarchy.</p><div class="editor-actions"><button class="btn primary" data-action="apply-session" type="button">Apply session</button><button class="btn ghost" data-action="cancel-session" type="button">Cancel edits</button></div></div><div class="specimen"><div class="title-row"><h3>02 / Compact duration study</h3></div>${durationModule("atlas-compact", "compact")}<p class="caption">Equal 64px dials, 8px inset, 4 × 12px pointer. A named study/dev profile; promotion stays human-cued.</p></div><div class="specimen module chocolate">${rateModule("atlas-large-rate", false)}<p class="caption">Relative coarse/fine motion. Stationary light and enclosure; cents survive every whole-dollar adjustment.</p></div><div class="specimen module chocolate">${rateModule("atlas-small-rate", true)}<p class="caption">Compact People receiver. 64px coarse / 56px fine; exact values keep the same person and rate owner.</p></div>`;
  for (const el of $$("[data-select-person]"))
    el.innerHTML = accepted.people
      .map((p) => `<option value="${p.id}">${p.name}</option>`)
      .join("");
  const qualityBank = $("[data-quality-bank]");
  qualityBank.style.setProperty("--channels", "6");
  qualityBank.innerHTML = qualityDefs
    .map(
      (d) =>
        `<div class="channel ${d.id === "sigma" ? "sigma" : ""}" data-quality-channel="${d.id}"><label for="quality-${d.id}">${d.label}</label><output for="quality-${d.id}"></output><div class="fader-well"><input type="range" id="quality-${d.id}" data-quality-fader="${d.id}" min="${d.min}" max="${d.max}" step="${d.step}" value="${qualityDraft[d.id]}" aria-describedby="quality-${d.id}-ends"></div><span class="endpoints" id="quality-${d.id}-ends"><span>${d.low}</span><span>${d.high}</span></span></div>`,
    )
    .join("");
  $("[data-quality-exact]").innerHTML = qualityDefs
    .map(
      (d) =>
        `<div class="field"><label for="quality-exact-${d.id}">${d.label}</label><input type="text" inputmode="decimal" id="quality-exact-${d.id}" data-quality-exact="${d.id}" maxlength="12"><span class="hint">${d.min}–${d.max}${d.id === "sigma" ? " / 0.5 steps" : " / whole steps"}</span></div>`,
    )
    .join("");
  $("[data-shared-exact]").innerHTML = catalogue.channels
    .map(
      (d) =>
        `<div class="field"><label for="shared-${d.id}">${esc(d.label)}</label><input type="text" inputmode="numeric" maxlength="12" id="shared-${d.id}" data-shared-exact="${d.id}" aria-describedby="change-error"></div>`,
    )
    .join("");
  function buildChange() {
    if (lastFramework === state.framework) return;
    releaseAll();
    lastFramework = state.framework;
    const f = catalogue.frameworks.find((f) => f.id === state.framework);
    $("[data-change-bank]").style.setProperty(
      "--channels",
      String(f.components.length),
    );
    $("[data-change-bank]").innerHTML = f.components
      .map(
        (c, i) =>
          `<div class="channel" data-change-channel="${c.id}"><label for="change-fader-${c.id}">${esc(c.label)}</label><output for="change-fader-${c.id}"></output><div class="fader-well"><input type="range" id="change-fader-${c.id}" data-change-fader="${c.id}" data-component-index="${i}" min="0" max="25" step="1" value="0" aria-describedby="change-error"></div><span class="endpoints"><span>0</span><span>25</span></span></div>`,
      )
      .join("");
    $("[data-change-exact]").innerHTML = f.components
      .map(
        (c, i) =>
          `<div class="field"><label for="change-exact-${c.id}">${esc(c.label)}</label><input type="text" inputmode="numeric" maxlength="12" id="change-exact-${c.id}" data-change-exact="${c.id}" data-component-index="${i}" aria-describedby="change-error"><span class="hint">0–25 parts</span></div>`,
      )
      .join("");
  }
  function syncQuantities() {
    const raw = draftSession(),
      m = duration(raw),
      h = whole(raw?.hours ?? "", 24),
      mins = whole(raw?.minutes ?? "", 59),
      valid = m !== null;
    for (const input of $$("[data-exact=time]")) {
      if (input.value !== raw[input.dataset.part])
        input.value = raw[input.dataset.part];
      input.setAttribute(
        "aria-invalid",
        String(
          (input.dataset.part === "hours" ? h : mins) === null ||
            (h !== null && mins !== null && h * 60 + mins > 1440),
        ),
      );
    }
    for (const input of $$("[data-dial=time]")) {
      const part = input.dataset.part,
        max =
          part === "hours"
            ? mins === null
              ? 24
              : Math.floor((1440 - mins) / 60)
            : h === null
              ? 59
              : Math.min(59, 1440 - h * 60),
        val = part === "hours" ? h : mins;
      input.max = String(Math.max(0, max));
      input.disabled = !valid;
      input.parentElement.dataset.unavailable = String(!valid);
      if (valid) {
        input.value = String(val);
        input.parentElement.style.setProperty(
          "--angle",
          `${-135 + (val * 270) / (part === "hours" ? 24 : 59)}deg`,
        );
        input.setAttribute("aria-valuetext", `${val} ${part} per session`);
      } else
        input.setAttribute(
          "aria-valuetext",
          "Enter valid hours and minutes in the exact fields.",
        );
    }
    for (const output of $$("[data-duration-reading]")) {
      output.querySelector("[data-hours-reading]").textContent =
        h === null ? "—" : String(h).padStart(2, "0");
      output.querySelector("[data-minutes-reading]").textContent =
        mins === null || m === null ? "—" : String(mins).padStart(2, "0");
    }
    for (const node of $$("[data-time-feedback]"))
      node.textContent = valid
        ? ""
        : "Enter valid hours and minutes; raw spelling stays available.";
    for (const btn of $$("[data-action=step-time]")) {
      const val = btn.dataset.part === "hours" ? h : mins,
        inc = Number(btn.dataset.direction),
        next =
          val === null
            ? null
            : btn.dataset.part === "hours"
              ? (val + inc) * 60 + (mins ?? 0)
              : (h ?? 0) * 60 + val + inc;
      btn.disabled =
        !valid ||
        next < 0 ||
        next > 1440 ||
        (btn.dataset.part === "minutes" && (val + inc < 0 || val + inc > 59));
    }
    const r = draftRate().raw,
      n = cents(r),
      rateOK = !Number.isNaN(n);
    for (const input of $$("[data-exact=rate]")) {
      if (input.value !== r) input.value = r;
      input.setAttribute("aria-invalid", String(!rateOK));
    }
    for (const el of $$("[data-rate-person]")) el.textContent = person().name;
    for (const input of $$("[data-dial=rate]")) {
      input.disabled = !rateOK;
      input.min = n === 0 || n === null ? "0" : "-1";
      input.max = n === 1000000 ? "0" : "1";
      input.value = "0";
      input.parentElement.dataset.unavailable = String(!rateOK);
      input.parentElement.style.setProperty(
        "--angle",
        `${angles.get(input.id) || 0}deg`,
      );
      input.setAttribute(
        "aria-valuetext",
        rateOK
          ? n === null
            ? "Rate needed. A deliberate gesture begins an amount."
            : `${money(n)} per hour; relative ${input.dataset.step} dollar increments`
          : "Enter a valid hourly rate.",
      );
    }
    for (const el of $$("[data-rate-reading] strong"))
      el.textContent = Number.isNaN(n) ? "Repair amount" : money(n);
    for (const el of $$("[data-rate-feedback]"))
      el.textContent = rateOK
        ? n === null
          ? "Unknown rate retained; a deliberate rate gesture can begin an amount."
          : ""
        : "Enter 0–10000 with up to two decimal places. The dials rest while this text is repaired.";
    for (const btn of $$("[data-action=step-rate]"))
      btn.disabled =
        !rateOK ||
        (Number(btn.dataset.direction) < 0 && (n === null || n === 0)) ||
        (Number(btn.dataset.direction) > 0 && n === 1000000);
    for (const g of [...activeGestures.keys()])
      if (g.disabled) releaseGesture(g);
    for (const el of $$("[data-select-person]"))
      el.value = state.selectedPerson;
    for (const input of $$("[data-session-field]")) {
      const v = raw[input.dataset.sessionField];
      if (input.type === "radio") input.checked = input.value === v;
      else input.value = v;
    }
    const s = session();
    $("[data-editor-title]").textContent = sessionName(s);
    $("[data-session-dirty]").textContent =
      JSON.stringify(raw) === JSON.stringify(baseSession(s))
        ? "Accepted values in view"
        : "Draft changes / Apply to accept";
    const remove = $("[data-action=remove-current-session]");
    remove.disabled = sessionsFor(s.planId).length <= 1;
    remove.setAttribute(
      "aria-label",
      `Remove ${sessionName(s)}${remove.disabled ? "; retain at least one session" : ""}`,
    );
  }
  function syncReadings() {
    const s = session(),
      v = valueOf(s),
      raw = draftSession(),
      m = duration(raw),
      d = m === null ? null : valueOf(s, m);
    for (const el of $$("[data-duration-projection]"))
      el.textContent =
        d === null
          ? "Draft reading awaits complete duration."
          : `Draft session reading at accepted rates: ${money(d.known)}${d.missing ? " known subtotal / rate needed" : ""}.`;
    $("[data-session-readings]").innerHTML =
      `<div class="reading"><dt>Accepted session duration</dt><dd>${time(s.minutes)}</dd><small>per participating person</small></div><div class="reading"><dt>Accepted participation</dt><dd>${s.participants.length} people</dd><small>${s.status === "paused" ? "Paused / planned effort retained" : "Full duration for each person"}</small></div><div class="reading"><dt>${v.missing ? "Known accepted subtotal" : "Accepted session value"}</dt><dd>${money(v.known)}</dd><small>${v.missing ? `${v.missing} rate needed` : "USD / planned work, not an invoice"}</small></div>`;
    $("[data-revision]").textContent =
      `REV ${String(accepted.revision).padStart(3, "0")}`;
    $("[data-history-count]").textContent =
      `${history.length} saved edit${history.length === 1 ? "" : "s"}`;
    $("[data-action=undo]").disabled = !history.length;
  }
  function syncEditorSlot() {
    const slot = $(
        `[data-session-slot="${state.view === "sequence" ? "sequence" : "desk"}"]`,
      ),
      show =
        state.editorOpen &&
        (state.view === "desk" || state.view === "sequence");
    if (editor.parentElement !== slot) slot.append(editor);
    editor.hidden = !show;
    $("[data-action=open-editor]").hidden = state.editorOpen;
  }
  function syncSessionSelect() {
    for (const el of $$("[data-select-session]")) {
      const options = accepted.sessions
        .map(
          (s) =>
            `<option value="${s.id}">${esc(sessionName(s))}${s.status === "paused" ? " / paused" : ""}</option>`,
        )
        .join("");
      if (el.innerHTML !== options) el.innerHTML = options;
      el.value = state.selectedSession;
    }
    const p = session().planId;
    $("[data-occurrence-rail]").innerHTML = sessionsFor(p)
      .map(
        (s) =>
          `<button type="button" class="session-pad ${s.funding === "extra" ? "extra" : ""} ${s.status === "paused" ? "paused" : ""}" data-open-session="${s.id}" data-focuskey="occ-${s.id}" aria-controls="session-editor" aria-expanded="${state.editorOpen && s.id === state.selectedSession}" aria-label="Inspect ${esc(sessionName(s))}">${String(ordinal(s)).padStart(2, "0")}${s.status === "paused" ? " Ⅱ" : ""}</button>`,
      )
      .join("");
  }
  function componentValue(index) {
    const values = associations[state.framework][index].map((id) => ({
        raw: changeDraft[id],
        v: whole(changeDraft[id], 25),
      })),
      bad = values.find((x) => x.v === null);
    return bad
      ? { valid: false, raw: bad.raw, value: null }
      : {
          valid: true,
          raw: String(Math.max(...values.map((x) => x.v))),
          value: Math.max(...values.map((x) => x.v)),
        };
  }
  function syncChange() {
    buildChange();
    $("#framework").value = state.framework;
    $("#lens").value = state.lens;
    const f = catalogue.frameworks.find((f) => f.id === state.framework);
    f.components.forEach((c, i) => {
      const v = componentValue(i),
        ch = $(`[data-change-channel="${c.id}"]`),
        range = ch.querySelector("input"),
        exact = $(`[data-change-exact="${c.id}"]`);
      ch.dataset.current = String(c.id === state.activeChange);
      ch.querySelector("output").textContent = v.valid
        ? `${v.value} / 25`
        : "Repair";
      range.disabled = !v.valid;
      if (v.valid) {
        range.value = String(v.value);
        ch.querySelector(".fader-well").style.setProperty(
          "--fill",
          `${v.value * 4}%`,
        );
        range.setAttribute(
          "aria-valuetext",
          `${v.value} of 25 emphasis parts for ${c.label}`,
        );
      }
      if (exact.value !== v.raw) exact.value = v.raw;
      exact.setAttribute("aria-invalid", String(!v.valid));
    });
    for (const el of $$("[data-shared-exact]")) {
      const raw = changeDraft[el.dataset.sharedExact];
      if (el.value !== raw) el.value = raw;
      el.setAttribute("aria-invalid", String(whole(raw, 25) === null));
    }
    $("#change-error").textContent = Object.values(changeDraft).some(
      (v) => whole(v, 25) === null,
    )
      ? "Enter a whole value from 0 to 25 parts. Incomplete raw entries remain with their stored channels."
      : "";
    $("[data-change-reading]").textContent =
      JSON.stringify(changeDraft) === JSON.stringify(accepted.change)
        ? "Accepted emphasis in view"
        : "Proposal retained across framework views";
  }
  function qualityPadHTML() {
    const req = requiredChecks(qualityDraft);
    return concepts
      .map(([id, label]) => {
        const checked = qualityDraft.included.includes(id),
          locked = req.has(id);
        return `<label class="quality-pad"><input type="checkbox" data-quality-check="${id}" data-focuskey="qcheck-${id}" ${checked ? "checked" : ""} ${locked ? "disabled" : ""} aria-label="${esc(label)}${locked ? "; required by the current illustration settings" : ""}"><span><strong>${label}</strong><span class="lock">${locked ? "LOCKED · " + esc(req.get(id)) : checked ? "Included in proposal" : "Available check"}</span></span></label>`;
      })
      .join("");
  }
  function syncQuality() {
    for (const d of qualityDefs) {
      const v = qualityValue(qualityDraft, d.id),
        ch = $(`[data-quality-channel="${d.id}"]`),
        range = ch.querySelector("input"),
        exact = $(`[data-quality-exact="${d.id}"]`);
      ch.dataset.current = String(state.activeQuality === d.id);
      range.disabled = v === null;
      if (v !== null) {
        range.value = String(v);
        ch.querySelector(".fader-well").style.setProperty(
          "--fill",
          `${((v - d.min) / (d.max - d.min)) * 100}%`,
        );
        range.setAttribute(
          "aria-valuetext",
          d.id === "sigma"
            ? `${v} sigma attention`
            : `${d.label}: ${levelNames[v]}`,
        );
      }
      ch.querySelector("output").textContent =
        v === null
          ? "Repair"
          : d.id === "sigma"
            ? `${v.toFixed(1)}σ`
            : levelNames[v];
      if (exact.value !== qualityDraft[d.id]) exact.value = qualityDraft[d.id];
      exact.setAttribute("aria-invalid", String(v === null));
    }
    const sigma = qualityValue(qualityDraft, "sigma");
    $("[data-sigma-reading]").textContent =
      sigma === null ? "Complete threshold" : `±${sigma.toFixed(1)} σ`;
    $("[data-pressure-reading]").textContent =
      sigma === null
        ? "Exact threshold remains available for repair."
        : `Authored illustration / ${sigma >= 4 ? "narrow" : sigma >= 2.5 ? "wider" : "broad"} reference tails`;
    const html = qualityPadHTML();
    if (html !== lastQualityPadKey) {
      $("[data-quality-pads]").innerHTML = html;
      lastQualityPadKey = html;
    }
    $("[data-check-count]").textContent =
      `${qualityDraft.included.length} / ${concepts.length} included`;
    $("#quality-error").textContent = qualityDefs.some(
      (d) => qualityValue(qualityDraft, d.id) === null,
    )
      ? "Complete each exact setting within its named range; the proposal remains available."
      : "";
  }
  function focusedKey() {
    const el = document.activeElement;
    return el?.dataset.focuskey || null;
  }
  function restoreKey(key) {
    if (!key) return;
    const target = $$("[data-focuskey]").find(
      (el) => el.dataset.focuskey === key && !el.closest("[hidden]"),
    );
    target?.focus({ preventScroll: true });
  }
  function renderSequence() {
    const focus = focusedKey(),
      scope = state.planScope,
      period = state.periodScope;
    $("[data-plan-scope]").innerHTML =
      `<button class="btn dark" data-plan-scope="all" data-focuskey="scope-all" type="button" aria-pressed="${scope === "all"}">All plans</button>` +
      accepted.plans
        .map(
          (p) =>
            `<button class="btn dark" data-plan-scope="${p.id}" data-focuskey="scope-${p.id}" type="button" aria-pressed="${scope === p.id}">${esc(p.name)}</button>`,
        )
        .join("");
    $("[data-action=period-overview]").hidden = period === null;
    $("[data-period-reading]").textContent =
      period === null
        ? "All periods"
        : `Sprint ${String(period + 1).padStart(2, "0")}`;
    const visible = accepted.sessions.filter(
        (s) => scope === "all" || s.planId === scope,
      ),
      board = $("[data-board]");
    board.classList.toggle("detail", period !== null);
    const lanes = period === null ? [0, 1, 2] : [0, 1];
    board.innerHTML = lanes
      .map((i) => {
        const rows = visible.filter((s) =>
          period === null
            ? s.period === i
            : s.period === period && s.week === i,
        );
        let clips = "";
        if (period === null) {
          for (const [kind, label] of [
            ["funded", "Within funded time"],
            ["extra", "Extra investment"],
            ["paused", "Paused"],
          ]) {
            const group = rows.filter((s) =>
              kind === "paused"
                ? s.status === "paused"
                : s.status !== "paused" && s.funding === kind,
            );
            if (group.length)
              clips += `<button type="button" class="clip ${kind}" data-open-period="${i}" data-focuskey="period-${i}-${kind}" aria-label="Open Sprint ${i + 1}, ${group.length} ${esc(label)} sessions"><strong>${label}</strong><span class="meta">${group.length} session${group.length === 1 ? "" : "s"} · ${time(group.reduce((n, s) => n + s.minutes, 0))}</span><span>Open this period →</span></button>`;
          }
        } else
          clips = rows
            .map(
              (s) =>
                `<button type="button" class="clip ${s.funding === "extra" ? "extra" : ""} ${s.status === "paused" ? "paused" : ""}" data-open-session="${s.id}" data-focuskey="clip-${s.id}" aria-controls="session-editor" aria-expanded="${state.editorOpen && s.id === state.selectedSession}"><strong>${esc(sessionName(s))}</strong><span class="meta">${time(s.minutes)} · ${s.status === "paused" ? "Ⅱ Paused" : s.funding === "extra" ? "Extra investment" : "Within funded time"}</span></button>`,
            )
            .join("");
        if (!clips) clips = '<p class="small">Sessions to place here</p>';
        const dest = period === null ? i : period,
          week = period === null ? 0 : i;
        return `<section class="lane"><h3>${period === null ? "Sprint " + String(i + 1).padStart(2, "0") : "Week " + (i + 1)}</h3><p class="small">${period === null ? "Two named weeks" : "Sprint " + String(period + 1).padStart(2, "0")}</p><div class="lane-clips">${clips}</div><button type="button" class="creation" data-action="${scope === "all" ? "new-plan" : "append-session"}" data-period="${dest}" data-week="${week}" data-plan="${scope}" data-focuskey="lane-add-${dest}-${week}"><span aria-hidden="true">+</span>${scope === "all" ? "New plan" : "Add session"}</button></section>`;
      })
      .join("");
    const cols = period === null ? [0, 1, 2] : [0, 1],
      plans = accepted.plans.filter((p) => scope === "all" || p.id === scope);
    $("[data-tracks]").innerHTML =
      `<caption>Session tracks · ${period === null ? "plan overview" : "Sprint " + (period + 1) + " detail"} · numbered pads inspect, plus appends</caption><thead><tr><th scope="col">Activity plan</th>${cols.map((i) => `<th scope="col">${period === null ? "Sprint " + (i + 1) : "Week " + (i + 1)}</th>`).join("")}</tr></thead><tbody>${plans
        .map(
          (p) =>
            `<tr><th scope="row"><button type="button" class="track-key" data-plan-scope="${p.id}" data-focuskey="track-${p.id}" aria-pressed="${scope === p.id}">${esc(p.name)}<span aria-hidden="true">›</span></button><span class="small light-quiet">${sessionsFor(p.id).length} occurrences</span></th>${cols
              .map((i) => {
                const rows = sessionsFor(p.id).filter((s) =>
                    period === null
                      ? s.period === i
                      : s.period === period && s.week === i,
                  ),
                  dest = period === null ? i : period,
                  week = period === null ? 0 : i;
                return `<td><div class="pad-wrap">${rows.map((s) => `<button type="button" class="session-pad ${s.funding === "extra" ? "extra" : ""} ${s.status === "paused" ? "paused" : ""}" data-open-session="${s.id}" data-focuskey="track-session-${s.id}" aria-controls="session-editor" aria-expanded="${state.editorOpen && state.selectedSession === s.id}" aria-label="Inspect ${esc(sessionName(s))}, ${time(s.minutes)}${s.status === "paused" ? ", paused" : ""}">${String(ordinal(s)).padStart(2, "0")}${s.status === "paused" ? " Ⅱ" : ""}</button>`).join("")}<button type="button" class="append-pad" data-action="append-session" data-plan="${p.id}" data-period="${dest}" data-week="${week}" data-focuskey="append-${p.id}-${dest}-${week}" aria-label="Append a session to ${esc(p.name)} in Sprint ${dest + 1}, Week ${week + 1}">+</button></div></td>`;
              })
              .join("")}</tr>`,
        )
        .join(
          "",
        )}${scope === "all" ? `<tr><th scope="row">New plan</th>${cols.map((i) => `<td><button type="button" class="btn ghost" data-action="new-plan" data-period="${period === null ? i : period}" data-week="${period === null ? 0 : i}" data-focuskey="track-new-${i}">+ New plan</button></td>`).join("")}</tr>` : ""}</tbody>`;
    restoreKey(focus);
  }
  function expectedSpread(choice, pid) {
    const target =
      choice === "one"
        ? 1
        : choice === "half"
          ? Math.ceil(accepted.plans.length / 2)
          : accepted.plans.length;
    return accepted.sessions.map((s) => {
      const included = s.participants.includes(pid),
        inTarget = accepted.plans.findIndex((p) => p.id === s.planId) < target;
      return inTarget || (included && s.participants.length === 1);
    });
  }
  function renderSupport() {
    const focus = focusedKey();
    $("[data-support]").innerHTML =
      `<caption>Fictional people × individual working sessions · accepted planned work</caption><thead><tr><th scope="col">Person / available time</th>${accepted.sessions.map((s) => `<th scope="col" class="${s.status === "paused" ? "paused-column" : ""}"><button type="button" class="person-key" data-inspect-session="${s.id}" data-focuskey="support-session-${s.id}" aria-controls="session-editor">${esc(sessionName(s))}</button><span class="person-context">${time(s.minutes)}${s.status === "paused" ? " · Ⅱ Paused" : ""}<br>${s.funding === "extra" ? "Extra investment" : "Within funded time"}</span></th>`).join("")}</tr></thead><tbody>${accepted.people
        .map(
          (p) =>
            `<tr><th scope="row"><button type="button" class="person-key" data-inspect-person="${p.id}" data-focuskey="support-person-${p.id}">${p.name}</button><span class="person-context">${money(cents(p.rate))}${p.rate !== "" ? " / hour" : ""}<br>${time(p.funded)} funded</span></th>${accepted.sessions
              .map((s) => {
                const included = s.participants.includes(p.id),
                  sole = included && s.participants.length === 1,
                  r = cents(p.rate),
                  v = r === null ? null : Math.round((s.minutes * r) / 60);
                return `<td class="${s.status === "paused" ? "paused-column" : ""}"><label class="participation"><input type="checkbox" data-participation="${p.id}" data-session="${s.id}" data-focuskey="participation-${p.id}-${s.id}" ${included ? "checked" : ""} ${sole ? "disabled" : ""} aria-describedby="${sole ? "sole-hint" : "support-title"}" aria-label="${esc(p.name + " in " + sessionName(s) + (s.status === "paused" ? ", paused" : "") + (sole ? "; final participant. Add another person before removing" : ""))}"><span class="checkword">${included ? "Included" : "Available"}${s.status === "paused" ? " Ⅱ" : ""}</span><span class="time">${included ? time(s.minutes) : "0h 00m"}</span><span class="value">${included ? (v === null ? "Rate needed" : money(v)) : money(0)}</span></label></td>`;
              })
              .join("")}</tr>`,
        )
        .join(
          "",
        )}</tbody><tfoot><tr><th scope="row">Known planned value</th>${accepted.sessions.map((s) => `<td class="${s.status === "paused" ? "paused-column" : ""}">${money(valueOf(s).known)}${valueOf(s).missing ? " + rate needed" : ""}</td>`).join("")}</tr></tfoot>`;
    $("[data-sole-hint]").id = "sole-hint";
    const p = person(),
      current = accepted.sessions.map((s) => s.participants.includes(p.id));
    const matches = ["one", "half", "all"].filter(
        (choice) =>
          JSON.stringify(expectedSpread(choice, p.id)) ===
          JSON.stringify(current),
      ),
      active = matches.includes(state.lastSpread)
        ? state.lastSpread
        : matches[0];
    for (const b of $$("[data-spread]"))
      b.setAttribute("aria-pressed", String(b.dataset.spread === active));
    const selected = accepted.sessions.filter((s) =>
        s.participants.includes(p.id),
      ),
      mins = selected.reduce((n, s) => n + s.minutes, 0),
      numPlans = new Set(selected.map((s) => s.planId)).size,
      totalKnown = selected.reduce((n, s) => {
        const r = cents(p.rate);
        return n + (r === null ? 0 : Math.round((s.minutes * r) / 60));
      }, 0);
    $("[data-spread-reading]").textContent =
      `${active ? { one: "One plan", half: "Half", all: "All plans" }[active] : "Custom spread"} · ${numPlans} plans / ${selected.length} sessions`;
    const aggregate = accepted.sessions.reduce(
        (n, s) => n + s.minutes * s.participants.length,
        0,
      ),
      wholeKnown = accepted.sessions.reduce((n, s) => n + valueOf(s).known, 0),
      missing = accepted.sessions.some((s) => valueOf(s).missing);
    $("[data-support-readings]").innerHTML =
      `<div class="reading"><dt>${p.name} / assigned effort</dt><dd>${time(mins)}</dd><small>${time(p.funded)} funded / whole-session membership</small></div><div class="reading"><dt>${p.name} / known planned value</dt><dd>${p.rate === "" ? "Rate needed" : money(totalKnown)}</dd><small>Paused work remains included</small></div><div class="reading"><dt>All sessions / ${missing ? "known subtotal" : "planned value"}</dt><dd>${money(wholeKnown)}</dd><small>${time(aggregate)} person-time / ${missing ? "rates incomplete" : "accepted rates"}</small></div>`;
    restoreKey(focus);
  }
  function syncAll() {
    const focus = focusedKey();
    syncEditorSlot();
    syncSessionSelect();
    syncQuantities();
    syncReadings();
    syncChange();
    syncQuality();
    renderSequence();
    renderSupport();
    restoreKey(focus);
  }
  function selectSession(id, invoker = null, goDesk = false) {
    if (!accepted.sessions.some((s) => s.id === id)) return;
    releaseAll();
    state.editorEpoch++;
    if (
      state.selectedSession === id &&
      state.editorOpen &&
      invoker &&
      !goDesk
    ) {
      closeEditor(invoker);
      return;
    }
    state.selectedSession = id;
    state.editorOpen = true;
    if (invoker)
      lastInvoker = { key: invoker.dataset.focuskey, element: invoker };
    if (goDesk) {
      selectView("desk", false);
    }
    syncAll();
    announce(
      `INSPECT · ${sessionName(session())}; its own retained proposal is in view.`,
    );
  }
  function closeEditor(invoker = null) {
    releaseAll();
    state.editorEpoch++;
    state.editorOpen = false;
    syncAll();
    const fallback =
      state.view === "desk"
        ? $("[data-action=open-editor]")
        : $("#sequence-title");
    const key = lastInvoker?.key;
    if (key) restoreKey(key);
    else if (lastInvoker?.element?.isConnected)
      lastInvoker.element.focus({ preventScroll: true });
    else
      (invoker?.isConnected ? invoker : fallback)?.focus({
        preventScroll: true,
      });
    announce(
      "PARKED · Session controls closed; unfinished raw entries remain with this session.",
    );
  }
  function selectPerson(id) {
    if (!accepted.people.some((p) => p.id === id)) return;
    releaseAll();
    state.editorEpoch++;
    state.selectedPerson = id;
    syncAll();
  }
  function selectView(view, moveFocus = true) {
    const pane = $(`[data-pane="${view}"]`);
    if (!pane) return;
    releaseAll();
    state.editorEpoch++;
    if (view === "sequence" && state.view !== "sequence")
      state.editorOpen = false;
    state.view = view;
    for (const el of $$("[data-pane]")) el.hidden = el !== pane;
    for (const b of $$("[data-view]"))
      b.setAttribute("aria-pressed", String(b.dataset.view === view));
    root.dataset.activeView = view;
    syncAll();
    if (moveFocus) pane.querySelector("h2").focus({ preventScroll: true });
  }
  function appendSession(pid, period, week) {
    if (!accepted.plans.some((p) => p.id === pid)) return;
    const source = sessionsFor(pid)[0],
      newId = `s${nextRecord++}`;
    commit(
      `Added a working session to ${plan(pid).name} / Sprint ${period + 1}`,
      (next) =>
        next.sessions.push({
          ...clone(source),
          id: newId,
          period,
          week,
          status: "active",
        }),
    );
    state.editorOpen = false;
    state.editorEpoch++;
    syncAll();
  }
  function newPlan(period, week) {
    const names = new Set(accepted.plans.map((p) => p.name));
    let i = 1;
    while (names.has(`New plan ${i}`)) i++;
    const pid = `plan-${nextRecord++}`,
      sid = `s${nextRecord++}`;
    commit(`Created New plan ${i} in Sprint ${period + 1}`, (next) => {
      next.plans.push({ id: pid, name: `New plan ${i}` });
      next.sessions.push({
        id: sid,
        planId: pid,
        minutes: 30,
        period,
        week,
        participants: ["facilitator-1"],
        funding: "extra",
        status: "active",
      });
    });
    state.editorOpen = false;
    state.editorEpoch++;
    syncAll();
  }
  function performStepTime(part, direction) {
    const r = draftSession(),
      v = whole(r[part], part === "hours" ? 24 : 59);
    if (v === null || duration(r) === null) return;
    r[part] = String(
      Math.max(
        0,
        Math.min(
          part === "hours"
            ? Math.floor((1440 - Number(r.minutes)) / 60)
            : Math.min(59, 1440 - Number(r.hours) * 60),
          v + direction,
        ),
      ),
    );
    syncQuantities();
    syncReadings();
  }
  function performStepRate(direction) {
    const r = draftRate(),
      n = cents(r.raw);
    if (Number.isNaN(n)) return;
    r.raw = amount(Math.max(0, Math.min(1000000, (n ?? 0) + direction * 100)));
    syncQuantities();
    syncReadings();
  }
  function updateChangeComponent(index, raw) {
    for (const id of associations[state.framework][index])
      changeDraft[id] = raw;
    syncChange();
  }
  function applyChange() {
    if (Object.values(changeDraft).some((v) => whole(v, 25) === null)) {
      syncChange();
      announce(
        "REPAIR · Complete the named emphasis entries. Stored channel identities and unfinished text remain available.",
      );
      return;
    }
    commit(
      "Applied framework emphasis",
      (next) => (next.change = clone(changeDraft)),
    );
    syncChange();
  }
  function applyQuality() {
    if (qualityDefs.some((d) => qualityValue(qualityDraft, d.id) === null)) {
      syncQuality();
      announce(
        "REPAIR · Complete the quality settings within their named ranges.",
      );
      return;
    }
    commit(
      "Applied authored quality illustration",
      (next) => (next.quality = clone(qualityDraft)),
    );
    syncQuality();
  }
  function reset() {
    releaseAll();
    state.editorEpoch++;
    accepted = initial();
    history = [];
    sessionDrafts = new Map();
    rateDrafts = new Map();
    changeDraft = clone(accepted.change);
    qualityDraft = clone(accepted.quality);
    state.selectedSession = "s1";
    state.selectedPerson = "facilitator-1";
    state.editorOpen = true;
    state.planScope = "all";
    state.periodScope = null;
    state.lastSpread = null;
    state.framework = "adkar";
    state.lens = "people";
    angles.clear();
    syncAll();
    announce(
      "RESTORED · Fictional fixture restored. Memory-only drafts and local history restarted.",
    );
  }
  function onClick(event) {
    const target = event.target.closest("button");
    if (!target || target.disabled) return;
    if (target.dataset.view) {
      selectView(target.dataset.view);
      return;
    }
    if (target.dataset.openSession) {
      selectSession(target.dataset.openSession, target);
      return;
    }
    if (target.dataset.inspectSession) {
      selectSession(target.dataset.inspectSession, target, true);
      return;
    }
    if (target.dataset.inspectPerson) {
      selectPerson(target.dataset.inspectPerson);
      selectView("desk");
      $("#desk-rate").scrollIntoView({ block: "start" });
      return;
    }
    if (target.dataset.planScope) {
      releaseAll();
      state.editorEpoch++;
      state.planScope = target.dataset.planScope;
      state.editorOpen = false;
      syncAll();
      announce(
        `SCOPE · ${state.planScope === "all" ? "All plans" : plan(state.planScope).name}; period scope stays independent.`,
      );
      return;
    }
    if (target.dataset.openPeriod !== undefined) {
      releaseAll();
      state.editorEpoch++;
      state.periodScope = Number(target.dataset.openPeriod);
      state.editorOpen = false;
      syncAll();
      announce(
        `SCOPE · Sprint ${state.periodScope + 1} / week detail. Plan overview returns to the period board.`,
      );
      return;
    }
    if (target.dataset.spread) {
      const pid = state.selectedPerson,
        expected = expectedSpread(target.dataset.spread, pid);
      state.lastSpread = target.dataset.spread;
      commit(`${person().name} / ${target.textContent.trim()} spread`, (next) =>
        next.sessions.forEach((s, i) => {
          s.participants = s.participants.filter((id) => id !== pid);
          if (expected[i]) s.participants.push(pid);
        }),
      );
      syncAll();
      return;
    }
    const action = target.dataset.action;
    if (!action) return;
    switch (action) {
      case "undo":
        historyUndo();
        break;
      case "reset":
        reset();
        break;
      case "open-editor":
        state.editorOpen = true;
        state.editorEpoch++;
        syncAll();
        announce("RETURN · The retained session proposal is in view.");
        break;
      case "close-editor":
        closeEditor();
        break;
      case "apply-session":
        $("#session-form").requestSubmit();
        break;
      case "cancel-session":
        cancelSession();
        break;
      case "apply-rate":
        applyRate();
        break;
      case "cancel-rate":
        cancelRate();
        break;
      case "step-time":
        releaseAll();
        performStepTime(target.dataset.part, Number(target.dataset.direction));
        break;
      case "step-rate":
        releaseAll();
        performStepRate(Number(target.dataset.direction));
        break;
      case "period-overview":
        state.periodScope = null;
        state.editorOpen = false;
        state.editorEpoch++;
        syncAll();
        announce(
          "RETURN · Plan overview; loaded plan scope and accepted work stay in place.",
        );
        break;
      case "new-plan":
        newPlan(Number(target.dataset.period), Number(target.dataset.week));
        break;
      case "append-session":
        appendSession(
          target.dataset.plan,
          Number(target.dataset.period),
          Number(target.dataset.week),
        );
        break;
      case "add-current-session":
        if (duration() === null || duration() < 1) {
          announce(
            "REPAIR · Complete the visible duration before adding a session.",
          );
          break;
        }
        appendSession(session().planId, session().period, session().week);
        break;
      case "remove-current-session": {
        const s = session(),
          siblings = sessionsFor(s.planId);
        if (siblings.length <= 1) break;
        const nextSelected = siblings.find((x) => x.id !== s.id).id;
        state.selectedSession = nextSelected;
        commit(
          `Removed ${sessionName(s)}`,
          (next) =>
            (next.sessions = next.sessions.filter((x) => x.id !== s.id)),
        );
        sessionDrafts.delete(s.id);
        state.selectedSession = nextSelected;
        state.editorEpoch++;
        syncAll();
        break;
      }
      case "unknown-rate":
        releaseAll();
        draftRate().raw = "";
        syncAll();
        announce(
          "UNKNOWN · Hourly rate remains blank. A deliberate rate gesture can begin an amount.",
        );
        break;
      case "invalid-time":
        releaseAll();
        draftSession().minutes = "3x";
        syncAll();
        announce(
          "REPAIR REHEARSAL · “3x” remains visible. Exact correction restores tactile availability.",
        );
        break;
      case "repair-time":
        draftSession().minutes = "30";
        if (Number(draftSession().hours) === 24) draftSession().hours = "23";
        syncAll();
        announce(
          "REPAIRED · Exact minutes restored. Other draft fields remain available.",
        );
        break;
      case "remount": {
        mount();
        announce(
          "LIFETIME · Prior owner released. One replacement controller owns the same accepted state and retained drafts.",
        );
        break;
      }
      case "apply-lens": {
        const preset = lenses[state.lens];
        state.framework = preset.framework;
        state.activeChange = catalogue.frameworks.find(
          (f) => f.id === state.framework,
        ).components[0].id;
        catalogue.channels.forEach(
          (c, i) => (changeDraft[c.id] = String(preset.levels[i])),
        );
        state.editorEpoch++;
        syncAll();
        announce(
          "PROPOSAL · Authored lens preset loaded into the retained emphasis draft; Apply accepts it.",
        );
        break;
      }
      case "apply-change":
        applyChange();
        break;
      case "cancel-change":
        changeDraft = clone(accepted.change);
        syncChange();
        announce(
          "RESTORED · Emphasis proposal matches accepted channel values.",
        );
        break;
      case "apply-quality":
        applyQuality();
        break;
      case "cancel-quality":
        qualityDraft = clone(accepted.quality);
        syncQuality();
        announce(
          "RESTORED · Quality illustration matches its accepted values.",
        );
        break;
    }
  }
  function onInput(event) {
    const el = event.target;
    if (el.dataset.exact === "time") {
      releaseAll();
      draftSession()[el.dataset.part] = el.value;
      syncQuantities();
      syncReadings();
      return;
    }
    if (el.dataset.exact === "rate") {
      releaseAll();
      draftRate().raw = el.value;
      syncQuantities();
      syncReadings();
      return;
    }
    if (el.dataset.dial) {
      if (activeGestures.has(el)) return;
      const token = lease(el),
        b = binding(el);
      if (!token) return;
      if (b.kind === "rate") {
        const delta = Number(el.value),
          n = cents(b.raw);
        if (!Number.isNaN(n) && delta) {
          const next = Math.max(
            0,
            Math.min(1000000, (n ?? 0) + delta * b.step * 100),
          );
          angles.set(el.id, (angles.get(el.id) || 0) + delta * 12);
          writeBinding(el, amount(next), token);
        }
      } else writeBinding(el, el.value, token);
      return;
    }
    if (el.dataset.changeFader) {
      state.activeChange = el.dataset.changeFader;
      updateChangeComponent(Number(el.dataset.componentIndex), el.value);
      return;
    }
    if (el.dataset.changeExact) {
      state.activeChange = el.dataset.changeExact;
      updateChangeComponent(Number(el.dataset.componentIndex), el.value);
      return;
    }
    if (el.dataset.sharedExact) {
      changeDraft[el.dataset.sharedExact] = el.value;
      syncChange();
      return;
    }
    if (el.dataset.qualityFader) {
      state.activeQuality = el.dataset.qualityFader;
      qualityDraft[el.dataset.qualityFader] = el.value;
      arrangeQuality(qualityDraft);
      syncQuality();
      return;
    }
    if (el.dataset.qualityExact) {
      state.activeQuality = el.dataset.qualityExact;
      qualityDraft[el.dataset.qualityExact] = el.value;
      arrangeQuality(qualityDraft);
      syncQuality();
      return;
    }
  }
  function onChange(event) {
    const el = event.target;
    if (el.matches("[data-select-session]")) {
      selectSession(el.value, null, false);
      return;
    }
    if (el.matches("[data-select-person]")) {
      selectPerson(el.value);
      return;
    }
    if (el.dataset.sessionField) {
      draftSession()[el.dataset.sessionField] = el.value;
      syncQuantities();
      return;
    }
    if (el.id === "motion") {
      document.documentElement.dataset.motion = el.value;
      announce(
        `MOTION · ${el.options[el.selectedIndex].text}; system reduced-motion remains authoritative.`,
      );
      return;
    }
    if (el.id === "framework") {
      releaseAll();
      state.editorEpoch++;
      state.framework = el.value;
      state.activeChange = catalogue.frameworks.find(
        (f) => f.id === state.framework,
      ).components[0].id;
      syncChange();
      announce(
        "READING · Framework changed; shared channels and incomplete exact entries remain available.",
      );
      return;
    }
    if (el.id === "lens") {
      state.lens = el.value;
      return;
    }
    if (el.dataset.participation) {
      const id = el.dataset.session,
        pid = el.dataset.participation,
        want = el.checked,
        s = accepted.sessions.find((s) => s.id === id);
      if (!want && s.participants.length <= 1) {
        syncAll();
        announce(
          "BOUNDARY · Add another person before removing the final participant.",
        );
        return;
      }
      state.lastSpread = null;
      commit(
        `${accepted.people.find((p) => p.id === pid).name} ${want ? "joined" : "left"} ${sessionName(s)}`,
        (next) => {
          const row = next.sessions.find((s) => s.id === id);
          row.participants = want
            ? [...new Set([...row.participants, pid])]
            : row.participants.filter((x) => x !== pid);
        },
      );
      return;
    }
    if (el.dataset.qualityCheck) {
      const id = el.dataset.qualityCheck;
      if (requiredChecks(qualityDraft).has(id)) return;
      qualityDraft.included = qualityDraft.included.filter((x) => x !== id);
      if (el.checked) qualityDraft.included.push(id);
      const focus = focusedKey();
      syncQuality();
      restoreKey(focus);
    }
  }
  function pointerAngle(event, center) {
    const x = event.clientX - center.x,
      y = event.clientY - center.y;
    return Math.hypot(x, y) < 4
      ? null
      : (Math.atan2(y, x) * 180) / Math.PI + 90;
  }
  function pointerDown(event) {
    const el = event.target.closest("[data-dial]");
    if (
      !el ||
      el.disabled ||
      !event.isPrimary ||
      event.button !== 0 ||
      window.matchMedia("(forced-colors: active)").matches
    )
      return;
    const token = lease(el),
      b = binding(el);
    if (!token || !b) return;
    releaseAll();
    event.preventDefault();
    el.focus({ preventScroll: true });
    if (lease(el) !== token) return;
    const box = el.getBoundingClientRect(),
      center = { x: box.left + box.width / 2, y: box.top + box.height / 2 },
      point = pointerAngle(event, center);
    if (point === null) return;
    const initialAngle =
        b.kind === "rate"
          ? angles.get(el.id) || 0
          : -135 + (Number(b.raw) * 270) / (b.part === "hours" ? 24 : 59),
      g = {
        pointerId: event.pointerId,
        token,
        raw: b.raw,
        center,
        lastAngle: point,
        angle:
          b.kind === "rate"
            ? initialAngle
            : Math.max(-135, Math.min(135, point > 180 ? point - 360 : point)),
        travel: 0,
        initialAngle,
        moved: false,
        x: event.clientX,
        y: event.clientY,
      };
    try {
      el.setPointerCapture(event.pointerId);
    } catch {
      return;
    }
    activeGestures.set(el, g);
    el.parentElement.dataset.dragging = "true";
    if (b.kind === "time") {
      const max = Number(el.max),
        scale = b.part === "hours" ? 24 : 59;
      writeBinding(
        el,
        String(Math.min(max, Math.round(((g.angle + 135) * scale) / 270))),
        token,
      );
    }
  }
  function pointerMove(event) {
    const el = event.target.closest("[data-dial]"),
      g = activeGestures.get(el);
    if (!g || event.pointerId !== g.pointerId) return;
    if (lease(el) !== g.token) {
      releaseGesture(el);
      return;
    }
    const p = pointerAngle(event, g.center);
    if (p === null) return;
    const delta = ((p - g.lastAngle + 540) % 360) - 180;
    g.lastAngle = p;
    const b = binding(el);
    if (b.kind === "time") {
      g.angle = Math.min(135, Math.max(-135, g.angle + delta));
      const scale = b.part === "hours" ? 24 : 59;
      writeBinding(
        el,
        String(
          Math.min(Number(el.max), Math.round(((g.angle + 135) * scale) / 270)),
        ),
        g.token,
      );
    } else {
      g.travel += delta;
      g.angle += delta;
      angles.set(el.id, g.angle);
      if (
        Math.abs(delta) >= 2 ||
        Math.hypot(event.clientX - g.x, event.clientY - g.y) >= 4
      )
        g.moved = true;
      const steps = Math.trunc(g.travel / 12);
      if (steps) {
        g.travel -= steps * 12;
        const n = cents(binding(el).raw);
        if (!Number.isNaN(n))
          writeBinding(
            el,
            amount(
              Math.max(0, Math.min(1000000, (n ?? 0) + steps * b.step * 100)),
            ),
            g.token,
          );
      } else el.parentElement.style.setProperty("--angle", `${g.angle}deg`);
    }
  }
  function pointerUp(event) {
    const el = event.target.closest("[data-dial]"),
      g = activeGestures.get(el);
    if (!g || event.pointerId !== g.pointerId) return;
    pointerMove(event);
    if (!activeGestures.has(el)) return;
    const b = binding(el);
    if (b.kind === "rate" && !g.moved && lease(el) === g.token) {
      const offset = event.clientX - g.center.x;
      if (Math.abs(offset) >= 4) {
        const n = cents(b.raw),
          step = offset > 0 ? 1 : -1;
        angles.set(el.id, g.angle + step * 12);
        writeBinding(
          el,
          amount(
            Math.max(0, Math.min(1000000, (n ?? 0) + step * b.step * 100)),
          ),
          g.token,
        );
      }
    }
    releaseGesture(el);
  }
  // In a scrolled sandbox Chrome can offset the compatibility click by the
  // frame's position. Only complete a tap that ended on the original control.
  function bindEmbeddedTaps(listen) {
    if (window === window.parent) return;
    const selector =
      'button, input[type="checkbox"], input[type="text"], label.participation, summary';
    let pressed;
    listen(root, "pointerdown", (event) => {
      pressed =
        event.isPrimary && event.pointerType === "touch"
          ? event.target.closest(selector)
          : null;
    });
    listen(root, "pointercancel", () => {
      pressed = null;
    });
    listen(
      root,
      "touchend",
      (event) => {
        const control = pressed;
        pressed = null;
        if (!control || !event.cancelable || event.touches.length) return;
        const { clientX, clientY } = event.changedTouches[0];
        if (!control.contains(document.elementFromPoint(clientX, clientY)))
          return;
        if (control.type === "text" && document.activeElement === control)
          return;
        event.preventDefault();
        if (control.type === "text") {
          control.focus({ preventScroll: true });
          control.select();
        } else control.click();
      },
      { passive: false },
    );
  }
  function mount() {
    if (controller) controller.destroy();
    mountEpoch++;
    const lifetime = new AbortController(),
      signal = lifetime.signal;
    let released = false;
    const listen = (target, name, fn, opts = {}) =>
      target.addEventListener(name, fn, { ...opts, signal });
    bindEmbeddedTaps(listen);
    listen(root, "click", onClick);
    listen(root, "input", onInput);
    listen(root, "change", onChange);
    listen(root, "submit", (event) => {
      if (event.target.id === "session-form") {
        event.preventDefault();
        applySession();
      }
    });
    listen(root, "pointerdown", pointerDown);
    listen(root, "pointermove", pointerMove);
    listen(root, "pointerup", pointerUp);
    listen(root, "pointercancel", (event) => {
      if (activeGestures.has(event.target)) releaseGesture(event.target, true);
    });
    listen(root, "lostpointercapture", (event) => {
      if (activeGestures.has(event.target)) releaseGesture(event.target);
    });
    listen(root, "focusout", (event) => {
      if (activeGestures.has(event.target)) releaseGesture(event.target);
    });
    listen(root, "keydown", (event) => {
      if (activeGestures.has(event.target)) {
        if (event.key === "Escape") {
          event.preventDefault();
          releaseGesture(event.target, true);
          announce(
            "CANCELLED GESTURE · Starting raw value restored to the same editor.",
          );
        } else releaseGesture(event.target);
      }
    });
    listen(window, "blur", () => releaseAll());
    listen(window, "pagehide", (event) => {
      if (event.persisted) releaseAll();
      else controller?.destroy();
    });
    listen(window.matchMedia("(forced-colors: active)"), "change", () => {
      releaseAll(true);
      syncQuantities();
    });
    const instance = {
      destroy() {
        if (released) return;
        releaseAll();
        released = true;
        lifetime.abort();
        if (controller === instance) controller = null;
      },
      get released() {
        return released;
      },
    };
    controller = instance;
    return instance;
  }
  window.StudioRackLab = Object.freeze({
    version: "0.1.0",
    getView: () => state.view,
    selectView,
    mount,
    destroy: () => controller?.destroy(),
    snapshot: () =>
      clone({
        accepted,
        sessionDrafts: Object.fromEntries(sessionDrafts),
        rateDrafts: Object.fromEntries(rateDrafts),
        changeDraft,
        qualityDraft,
        state,
        history: history.map((h) => h.label),
      }),
    diagnostics: () => ({
      activeControllers: controller ? 1 : 0,
      mountEpoch,
      activeGestures: activeGestures.size,
    }),
  });
  mount();
  selectView(
    document.documentElement.dataset.initialView ||
      new URLSearchParams(location.search).get("view") ||
      "desk",
    false,
  );
  syncAll();
})();
