const STORAGE = {
  user: "sn_tracker_user",
  start: "sn_tracker_start_date",
  checks: "sn_tracker_checks",
  comments: "sn_tracker_comments",
  daily: "sn_tracker_daily_note"
};

const PHASES = [
  {
    from: 1,
    to: 15,
    title: "Foundations",
    focus: "HTML, CSS, JavaScript basics + ServiceNow platform basics"
  },
  {
    from: 16,
    to: 35,
    title: "ServiceNow Core",
    focus: "Navigation, tables, forms, lists, ACL basics, update sets, client/server scripting"
  },
  {
    from: 36,
    to: 55,
    title: "ITSM + CSDM",
    focus: "Incident, problem, change, request, CMDB, CSDM model, service relationships"
  },
  {
    from: 56,
    to: 72,
    title: "CSM Implementer Track",
    focus: "Case management, portals, workflows, integrations, implementation approach"
  },
  {
    from: 73,
    to: 90,
    title: "Exam + Project Readiness",
    focus: "CSA/implementation exam prep, mock tests, revision, portfolio mini project"
  }
];

const DAY_TOPICS = [
  "HTML structure and semantic tags",
  "CSS selectors, box model, spacing",
  "Responsive layout with flex and grid",
  "JavaScript variables, arrays, objects",
  "JavaScript functions and events",
  "DOM manipulation basics",
  "Mini static tracker project",
  "ServiceNow architecture overview",
  "ServiceNow UI navigation and modules",
  "Tables, records, forms, and lists",
  "Dictionary and field types",
  "Import sets and data transform basics",
  "User/role/group model",
  "Client scripts fundamentals",
  "Business rules fundamentals",
  "GlideRecord querying basics",
  "Script include basics",
  "UI policies and data policies",
  "Catalog items and record producers",
  "Flow Designer introduction",
  "Notifications and email templates",
  "Update sets best practices",
  "Access controls (ACL) basics",
  "Scoped app basics",
  "Service Portal fundamentals",
  "REST API basics in ServiceNow",
  "Outbound REST and integration patterns",
  "Inbound integration and web services",
  "Debugging and logs",
  "Performance and script hygiene",
  "ITSM module structure",
  "Incident lifecycle deep dive",
  "Problem management workflow",
  "Change management workflow",
  "Request and fulfillment workflow",
  "Knowledge management basics",
  "CMDB foundation",
  "CI classes and relationships",
  "CSDM concepts and domains",
  "Business application mapping",
  "Technical services in CSDM",
  "Service offerings and portfolios",
  "Dependencies and service maps",
  "CSDM governance checklist",
  "Data quality and CMDB health",
  "CSM architecture overview",
  "Case table and lifecycle",
  "Consumer/contact/account model",
  "Case assignment and routing",
  "SLAs in CSM",
  "Playbooks and agent workspace",
  "Portal and self-service flow",
  "Knowledge integration with CSM",
  "Omnichannel support basics",
  "Major case management",
  "Implementation lifecycle planning",
  "Requirement mapping workshop",
  "Security and role matrix",
  "Migration and cutover basics",
  "Post go-live support planning",
  "CSA exam blueprint review",
  "CSA mock test set 1",
  "CSA weak areas revision",
  "CSA mock test set 2",
  "Implementation exam blueprint",
  "CSM Implementer mock set 1",
  "CSDM scenario questions",
  "Integration scenario questions",
  "UI and scripting scenario questions",
  "End-to-end mini project planning",
  "Build mini project: data model",
  "Build mini project: workflows",
  "Build mini project: UI and forms",
  "Build mini project: notifications",
  "Build mini project: reports",
  "Testing checklist and fixes",
  "Documentation and runbook",
  "Exam final revision pack",
  "CSA final mock + review",
  "CSM final mock + review",
  "Interview Q&A prep",
  "Resume and project summary update",
  "LinkedIn and portfolio update",
  "Final practical lab revision",
  "Go-live simulation exercise",
  "Confidence day and rest"
];

function getJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function setJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function formatDate(date) {
  return date.toISOString().split("T")[0];
}

function dayNumber(startDate, workDate) {
  const s = new Date(startDate + "T00:00:00");
  const w = new Date(workDate + "T00:00:00");
  const diff = Math.floor((w - s) / 86400000) + 1;
  return diff;
}

function getPhase(day) {
  return PHASES.find(p => day >= p.from && day <= p.to);
}

function checklistForDay(day) {
  const topic = DAY_TOPICS[day - 1] || "Revision and practice";
  return [
    { id: "study", text: `Study topic: ${topic}` },
    { id: "practice", text: "Hands-on practice for at least 45 minutes" },
    { id: "revise", text: "Revise yesterday notes and key terms" },
    { id: "exam", text: "Exam prep: 15-20 objective questions" },
    { id: "journal", text: "Write today's learning summary" }
  ];
}

const authArea = document.getElementById("authArea");
const startDateEl = document.getElementById("startDate");
const workDateEl = document.getElementById("workDate");
const dayInfoEl = document.getElementById("dayInfo");
const todayTopicEl = document.getElementById("todayTopic");
const phaseInfoEl = document.getElementById("phaseInfo");
const checklistEl = document.getElementById("checklist");
const progressEl = document.getElementById("progress");
const dailyNoteEl = document.getElementById("dailyNote");
const saveDailyBtn = document.getElementById("saveDailyNote");
const saveStatusEl = document.getElementById("saveStatus");
const coverageEl = document.getElementById("coverage");

function renderAuth() {
  const user = localStorage.getItem(STORAGE.user);
  if (user) {
    authArea.innerHTML = `
      <div class="auth-box">
        <span class="badge">Logged in: ${user}</span>
        <button class="btn secondary" id="logoutBtn" type="button">Logout</button>
      </div>
    `;
    document.getElementById("logoutBtn").onclick = () => {
      localStorage.removeItem(STORAGE.user);
      renderAuth();
      renderDay();
    };
    return;
  }

  authArea.innerHTML = `
    <div class="auth-box">
      <input id="username" type="text" placeholder="Username" />
      <input id="password" type="password" placeholder="Password" />
      <button class="btn" id="loginBtn" type="button">Login</button>
    </div>
  `;
  document.getElementById("loginBtn").onclick = () => {
    const u = document.getElementById("username").value.trim();
    const p = document.getElementById("password").value.trim();
    if (!u || !p) return;
    localStorage.setItem(STORAGE.user, u);
    renderAuth();
    renderDay();
  };
}

function renderCoverage() {
  coverageEl.innerHTML = PHASES.map(phase => `
    <div class="phase-block">
      <strong>Days ${phase.from}-${phase.to}: ${phase.title}</strong>
      <span>${phase.focus}</span>
    </div>
  `).join("");
}

function selectedDateState() {
  const start = startDateEl.value;
  const work = workDateEl.value;
  if (!start || !work) return null;
  const d = dayNumber(start, work);
  return { start, work, day: d };
}

function renderChecklist(items, keyPrefix, user) {
  const checkState = getJson(STORAGE.checks, {});
  const comments = getJson(STORAGE.comments, {});
  checklistEl.innerHTML = "";

  items.forEach(item => {
    const key = `${keyPrefix}:${item.id}`;
    const checked = !!checkState[key];
    const comment = comments[key] || "";
    const disabled = user ? "" : "disabled";

    const row = document.createElement("div");
    row.className = "check-row";
    row.innerHTML = `
      <div class="check-top">
        <label><input type="checkbox" data-key="${key}" ${checked ? "checked" : ""} ${disabled} /> ${item.text}</label>
        <button class="btn secondary" data-toggle="${key}" type="button" ${disabled}>Comment</button>
      </div>
      <div class="comment-wrap" id="c-${key.replace(/[^a-zA-Z0-9]/g, "_")}" style="display:none;">
        <textarea data-comment="${key}" rows="2" placeholder="Add comment for this checklist item...">${comment}</textarea>
        <button class="btn secondary" data-save="${key}" type="button">Save Comment</button>
      </div>
    `;
    checklistEl.appendChild(row);
  });

  checklistEl.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener("change", () => {
      checkState[cb.dataset.key] = cb.checked;
      setJson(STORAGE.checks, checkState);
      updateProgress(items, keyPrefix);
    });
  });

  checklistEl.querySelectorAll("[data-toggle]").forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.toggle;
      const el = document.getElementById("c-" + key.replace(/[^a-zA-Z0-9]/g, "_"));
      el.style.display = el.style.display === "none" ? "grid" : "none";
    });
  });

  checklistEl.querySelectorAll("[data-save]").forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.save;
      const txt = checklistEl.querySelector(`textarea[data-comment="${key}"]`);
      comments[key] = txt.value.trim();
      setJson(STORAGE.comments, comments);
      saveStatusEl.textContent = "Checklist comment saved.";
      setTimeout(() => (saveStatusEl.textContent = ""), 1300);
    });
  });
}

function updateProgress(items, keyPrefix) {
  const checkState = getJson(STORAGE.checks, {});
  const done = items.filter(i => checkState[`${keyPrefix}:${i.id}`]).length;
  progressEl.textContent = `Completed: ${done} / ${items.length}`;
}

function renderDay() {
  const state = selectedDateState();
  const user = localStorage.getItem(STORAGE.user);

  if (!state) {
    dayInfoEl.textContent = "Select start date and today's date.";
    todayTopicEl.textContent = "No day selected.";
    phaseInfoEl.textContent = "";
    checklistEl.innerHTML = "";
    progressEl.textContent = "Completed: 0 / 0";
    dailyNoteEl.value = "";
    return;
  }

  const { day, work } = state;
  if (day < 1 || day > 90) {
    dayInfoEl.innerHTML = `<span class="warn">Selected date is outside the 90-day window.</span>`;
    todayTopicEl.textContent = "Out of range.";
    phaseInfoEl.textContent = "";
    checklistEl.innerHTML = "";
    progressEl.textContent = "Completed: 0 / 0";
    dailyNoteEl.value = "";
    return;
  }

  const phase = getPhase(day);
  const topic = DAY_TOPICS[day - 1];
  const keyPrefix = `${work}|day${day}`;
  const items = checklistForDay(day);
  const daily = getJson(STORAGE.daily, {});

  dayInfoEl.textContent = `Day ${day} of 90 (${work})`;
  todayTopicEl.textContent = topic;
  phaseInfoEl.textContent = `Phase: ${phase.title} - ${phase.focus}`;

  renderChecklist(items, keyPrefix, user);
  updateProgress(items, keyPrefix);

  const dailyKey = `${work}|summary`;
  dailyNoteEl.value = daily[dailyKey] || "";
  dailyNoteEl.disabled = !user;
  saveDailyBtn.disabled = !user;
}

saveDailyBtn.addEventListener("click", () => {
  const state = selectedDateState();
  const user = localStorage.getItem(STORAGE.user);
  if (!state || !user) return;
  const daily = getJson(STORAGE.daily, {});
  daily[`${state.work}|summary`] = dailyNoteEl.value.trim();
  setJson(STORAGE.daily, daily);
  saveStatusEl.textContent = "Daily summary saved.";
  setTimeout(() => (saveStatusEl.textContent = ""), 1300);
});

function initDates() {
  const today = formatDate(new Date());
  const start = localStorage.getItem(STORAGE.start) || today;

  startDateEl.value = start;
  workDateEl.value = today;
}

startDateEl.addEventListener("change", () => {
  localStorage.setItem(STORAGE.start, startDateEl.value);
  renderDay();
});
workDateEl.addEventListener("change", renderDay);

renderAuth();
renderCoverage();
initDates();
renderDay();
