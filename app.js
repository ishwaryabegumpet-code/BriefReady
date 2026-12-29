const requestText = document.getElementById("requestText");
const analyzeBtn = document.getElementById("analyzeBtn");
const errorBox = document.getElementById("errorBox");
const resultArea = document.getElementById("resultArea");
const sample = "We need a website for our coaching centre. Students should be able to view our courses, learn about teachers and contact us. The website should look modern and be easy to use on mobile. We want it launched as soon as possible. Please include an admin area so our staff can update course details.";
let currentResult = null;

requestText.addEventListener("input", () => {
  document.getElementById("charCount").textContent = `${requestText.value.length.toLocaleString()} / 12,000 characters`;
});
document.getElementById("sampleBtn").addEventListener("click", () => {
  requestText.value = sample;
  requestText.dispatchEvent(new Event("input"));
  requestText.focus();
});

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function setText(id, value) { document.getElementById(id).textContent = value || ""; }
function renderItems(id, items, primary, secondary, evidence) {
  const host = document.getElementById(id);
  host.innerHTML = "";
  if (!items || !items.length) {
    host.innerHTML = '<div class="brief-item"><p>No items identified.</p></div>';
    return;
  }
  items.forEach(item => {
    const card = document.createElement("div");
    card.className = "brief-item";
    const strong = document.createElement("strong");
    strong.textContent = item[primary] || "";
    card.appendChild(strong);
    if (secondary && item[secondary]) {
      const p = document.createElement("p");
      p.textContent = item[secondary];
      card.appendChild(p);
    }
    if (evidence && item[evidence]) {
      const p = document.createElement("p");
      p.className = "evidence";
      p.textContent = "“" + item[evidence] + "”";
      card.appendChild(p);
    }
    host.appendChild(card);
  });
}
function renderDeliverables(items) {
  const host = document.getElementById("deliverablesList");
  host.innerHTML = "";
  (items || []).forEach((item, index) => {
    const row = document.createElement("label");
    row.className = "check-row";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = !!item.done;
    const content = document.createElement("span");
    content.contentEditable = "true";
    content.spellcheck = false;
    content.textContent = item.item || "";
    const note = document.createElement("small");
    note.textContent = item.basis || "";
    content.appendChild(note);
    checkbox.addEventListener("change", () => {
      row.classList.toggle("done", checkbox.checked);
      currentResult.deliverables[index].done = checkbox.checked;
    });
    content.addEventListener("input", () => currentResult.deliverables[index].item = content.childNodes[0].textContent);
    row.classList.toggle("done", checkbox.checked);
    row.append(checkbox, content);
    host.appendChild(row);
  });
}
function renderResult(data, mode) {
  currentResult = data;
  setText("briefTitle", data.project_title || "Project brief");
  setText("summaryText", data.summary || "");
  setText("originalText", data.original_request || requestText.value);
  renderItems("confirmedList", data.confirmed_requirements, "item", null, "evidence");
  renderItems("unclearList", data.unclear_wording, "wording", "why_unclear", "evidence");
  renderItems("missingList", data.missing_decisions, "decision", "why_needed", null);
  renderDeliverables(data.deliverables || []);
  const qs = (data.client_questions || []).map(q => ({question: q.question, priority: q.priority}));
  const qHost = document.getElementById("questionsList");
  qHost.innerHTML = "";
  if (!qs.length) qHost.innerHTML = '<div class="brief-item"><p>No questions generated.</p></div>';
  qs.forEach(q => {
    const card = document.createElement("div"); card.className = "brief-item";
    const p = document.createElement("p"); p.style.margin = "0";
    const tag = document.createElement("span"); tag.className = "priority " + String(q.priority).toLowerCase(); tag.textContent = q.priority || "Review";
    const question = document.createElement("strong"); question.textContent = q.question || "";
    p.append(tag); card.append(p, question); qHost.append(card);
  });
  setText("confirmedCount", (data.confirmed_requirements || []).length);
  setText("unclearCount", (data.unclear_wording || []).length);
  setText("missingCount", (data.missing_decisions || []).length);
  setText("deliverableCount", (data.deliverables || []).length);
  setText("questionCount", (data.client_questions || []).length);
  setText("modePill", mode);
  resultArea.hidden = false;
  resultArea.scrollIntoView({behavior:"smooth", block:"start"});
}
analyzeBtn.addEventListener("click", async () => {
  const value = requestText.value.trim();
  errorBox.hidden = true;
  if (value.length < 20) {
    errorBox.textContent = "Please paste a project request with at least 20 characters.";
    errorBox.hidden = false; return;
  }
  analyzeBtn.disabled = true;
  analyzeBtn.innerHTML = '<span class="spinner">◌</span> Analysing request…';
  try {
    const response = await fetch("/api/analyze", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({request:value})
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || "Unable to analyse request.");
    renderResult(payload.result, payload.mode);
  } catch (error) {
    errorBox.textContent = error.message || "Something went wrong. Please try again.";
    errorBox.hidden = false;
  } finally {
    analyzeBtn.disabled = false;
    analyzeBtn.innerHTML = '<span>✦</span> Generate project brief <span class="button-arrow">→</span>';
  }
});

function buildBriefText() {
  if (!currentResult) return "";
  const title = document.getElementById("briefTitle").innerText.trim();
  const summary = document.getElementById("summaryText").innerText.trim();
  const lines = [title, "", "PROJECT SUMMARY", summary, "", "CONFIRMED REQUIREMENTS"];
  (currentResult.confirmed_requirements || []).forEach(x => lines.push("- " + x.item + (x.evidence ? ` [Evidence: “${x.evidence}”]` : "")));
  lines.push("", "UNCLEAR WORDING");
  (currentResult.unclear_wording || []).forEach(x => lines.push(`- ${x.wording}: ${x.why_unclear} ${x.evidence ? `[Evidence: “${x.evidence}”]` : ""}`));
  lines.push("", "DECISIONS STILL MISSING");
  (currentResult.missing_decisions || []).forEach(x => lines.push(`- ${x.decision}: ${x.why_needed}`));
  lines.push("", "DELIVERABLES CHECKLIST");
  document.querySelectorAll("#deliverablesList .check-row").forEach(row => {
    const input = row.querySelector("input"); const span = row.querySelector("span");
    lines.push(`${input.checked ? "[x]" : "[ ]"} ${span.childNodes[0].textContent.trim()}`);
  });
  lines.push("", "QUESTIONS FOR THE CLIENT");
  (currentResult.client_questions || []).forEach(x => lines.push(`- [${x.priority || "Review"}] ${x.question}`));
  lines.push("", "ORIGINAL REQUEST", document.getElementById("originalText").innerText);
  lines.push("", "Generated with BriefReady · CLARIVO. Review before relying on this draft.");
  return lines.join("\n");
}
async function copyBrief() {
  const text = buildBriefText();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    showToast("Brief copied to clipboard.");
    setText("copyFeedback", "Copied successfully.");
  } catch (_) {
    const area = document.createElement("textarea"); area.value = text; document.body.appendChild(area);
    area.select(); document.execCommand("copy"); area.remove(); showToast("Brief copied to clipboard.");
  }
}
document.getElementById("copyAllBtn").addEventListener("click", copyBrief);
document.getElementById("copyAllBottom").addEventListener("click", copyBrief);
document.getElementById("startOverBtn").addEventListener("click", () => {
  requestText.value = ""; requestText.dispatchEvent(new Event("input"));
  resultArea.hidden = true; currentResult = null; errorBox.hidden = true;
  window.scrollTo({top:0, behavior:"smooth"});
});
let toastTimer;
function showToast(message) {
  const toast = document.getElementById("toast"); toast.textContent = message; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}
