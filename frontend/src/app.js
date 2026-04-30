import {
  saveDoc,
  listDocs,
  clearDocs,
  saveHistory,
  listHistory,
  clearHistory
} from "./storage.js";

const els = {
  backendStatus: document.getElementById("backendStatus"),
  statusDot: document.querySelector(".status-dot"),
  fileInput: document.getElementById("fileInput"),
  loadDocsBtn: document.getElementById("loadDocsBtn"),
  clearDocsBtn: document.getElementById("clearDocsBtn"),
  docsList: document.getElementById("docsList"),
  profileSelect: document.getElementById("profileSelect"),
  backendUrl: document.getElementById("backendUrl"),
  objective: document.getElementById("objective"),
  extraRules: document.getElementById("extraRules"),
  generateBtn: document.getElementById("generateBtn"),
  copyBtn: document.getElementById("copyBtn"),
  downloadBtn: document.getElementById("downloadBtn"),
  result: document.getElementById("result"),
  generationMeta: document.getElementById("generationMeta"),
  loadHistoryBtn: document.getElementById("loadHistoryBtn"),
  clearHistoryBtn: document.getElementById("clearHistoryBtn"),
  historyList: document.getElementById("historyList")
};

function setStatus(ok, text) {
  els.backendStatus.textContent = text;
  els.statusDot.classList.toggle("ok", Boolean(ok));
  els.statusDot.classList.toggle("error", ok === false);
}

async function checkBackend() {
  try {
    const res = await fetch(`${els.backendUrl.value}/health`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    setStatus(true, "Backend online");
  } catch {
    setStatus(false, "Backend offline");
  }
}

function humanSize(value) {
  if (!value) return "0 B";
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / 1024 / 1024).toFixed(1)} MB`;
}

async function renderDocs() {
  const docs = await listDocs();

  if (!docs.length) {
    els.docsList.innerHTML = `<div class="item"><div class="item-meta">Nenhum .md salvo.</div></div>`;
    return;
  }

  els.docsList.innerHTML = docs.map(doc => `
    <div class="item">
      <div class="item-title">${escapeHtml(doc.name)}</div>
      <div class="item-meta">${humanSize(doc.content?.length || 0)} · ${new Date(doc.updatedAt).toLocaleString()}</div>
    </div>
  `).join("");
}

async function renderHistory() {
  const items = await listHistory();

  if (!items.length) {
    els.historyList.innerHTML = `<div class="item"><div class="item-meta">Nenhum histórico.</div></div>`;
    return;
  }

  els.historyList.innerHTML = items.slice(0, 30).map(item => `
    <div class="item">
      <div class="item-title">${escapeHtml(item.profile || "Prompt")}</div>
      <div class="item-meta">${new Date(item.createdAt).toLocaleString()} · ${escapeHtml(item.model || "")}</div>
      <button class="secondary" data-history-id="${item.id}">Carregar</button>
    </div>
  `).join("");

  els.historyList.querySelectorAll("[data-history-id]").forEach(button => {
    button.addEventListener("click", async () => {
      const history = await listHistory();
      const item = history.find(x => x.id === button.dataset.historyId);
      if (!item) return;

      els.result.value = item.content || "";
      els.generationMeta.textContent = `Carregado do histórico · ${item.model || "modelo não informado"}`;
    });
  });
}

async function handleFiles(files) {
  for (const file of files) {
    const content = await file.text();
    await saveDoc({
      id: `${file.name}-${file.lastModified}`,
      name: file.name,
      content
    });
  }

  await renderDocs();
}

async function generate() {
  const docs = await listDocs();

  els.generateBtn.disabled = true;
  els.generationMeta.textContent = "Gerando...";
  els.result.value = "";

  try {
    const payload = {
      profileKey: els.profileSelect.value,
      objective: els.objective.value,
      extraRules: els.extraRules.value,
      docs: docs.map(({ name, content }) => ({ name, content }))
    };

    const response = await fetch(`${els.backendUrl.value}/api/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Falha ao gerar.");
    }

    els.result.value = data.content;
    els.generationMeta.textContent = `Modelo: ${data.model} · Perfil: ${data.profile}`;

    await saveHistory({
      profile: data.profile,
      model: data.model,
      content: data.content,
      objective: els.objective.value
    });

    await renderHistory();
  } catch (error) {
    els.result.value = `ERRO:\n${error.message}`;
    els.generationMeta.textContent = "Falha na geração.";
  } finally {
    els.generateBtn.disabled = false;
  }
}

function downloadMarkdown() {
  const content = els.result.value.trim();
  if (!content) return;

  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");

  a.href = url;
  a.download = `promptforge-${stamp}.md`;
  a.click();

  URL.revokeObjectURL(url);
}

async function copyResult() {
  const content = els.result.value;
  if (!content) return;

  await navigator.clipboard.writeText(content);
  els.generationMeta.textContent = "Resultado copiado.";
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

els.fileInput.addEventListener("change", (event) => handleFiles(event.target.files));
els.loadDocsBtn.addEventListener("click", renderDocs);
els.clearDocsBtn.addEventListener("click", async () => {
  await clearDocs();
  await renderDocs();
});
els.generateBtn.addEventListener("click", generate);
els.copyBtn.addEventListener("click", copyResult);
els.downloadBtn.addEventListener("click", downloadMarkdown);
els.loadHistoryBtn.addEventListener("click", renderHistory);
els.clearHistoryBtn.addEventListener("click", async () => {
  await clearHistory();
  await renderHistory();
});
els.backendUrl.addEventListener("change", checkBackend);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./service-worker.js");
}

await checkBackend();
await renderDocs();
await renderHistory();
