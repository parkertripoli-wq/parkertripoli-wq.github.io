// assets/extensions.js
// Extension hub UI logic, extracted from index.html.
// Concern: fetch, render, search, sort, and download Sloth Web extensions.
// Kept separate from index.html so each file has a single responsibility (SOLID SRP).
export const REPO = "parkertripoli-wq/parkertripoli-wq.github.io";
export const PATH = "extensions";
export const API = `https://api.github.com/repos/${REPO}/contents/${PATH}`;

/** Parse `@key value` metadata lines from an extension source file. */
export function parseMeta(text) {
  const meta = {};
  for (const line of String(text ?? "").split(/\r?\n/)) {
    const m = line.match(/^@(\w+)\s+(.+)/);
    if (m) meta[m[1]] = m[2];
  }
  return meta;
}

/** Case-insensitive substring match used by the search filter. */
export function matchesQuery(name, q) {
  return String(name ?? "").toLowerCase().includes(String(q ?? "").toLowerCase());
}

async function initExtensions() {
  const container = document.getElementById("extensions");
  const search = document.getElementById("search");
  const sort = document.getElementById("sort");
  const zipBtn = document.getElementById("zipAll");
  if (!container) return;
  let items = [];

  async function load() {
    container.innerHTML = "";
    let files = [];
    try {
      const resp = await fetch(API);
      files = await resp.json();
    } catch (err) {
      container.innerHTML = `<p style="color:var(--muted)">Failed to load extensions.</p>`;
      return;
    }
    for (const f of (Array.isArray(files) ? files : []).filter(
      (x) => x && x.name && x.name.endsWith(".js")
    )) {
      const raw = f.download_url;
      if (!raw) continue;
      let text = "";
      try {
        text = await fetch(raw).then((r) => r.text());
      } catch {}
      const meta = parseMeta(text);
      const name = (meta && meta.name) || f.name.replace(".js", "");
      const card = document.createElement("div");
      card.className = "extension";
      card.dataset.name = name.toLowerCase();
      card.dataset.size = f.size ?? 0;
      card.dataset.date = f.updated_at ?? "";
      card.innerHTML = `
        <span class="badge">${meta.version || "v1"}</span>
        <h3>${name}</h3>
        <p>${meta.description || "Official Sloth Web extension."}</p>
        <div class="meta">
          🧾 ${((f.size ?? 0) / 1024).toFixed(1)} KB ·
          🕒 ${new Date(f.updated_at || Date.now()).toLocaleDateString()}
        </div>
        <div class="actions">
          <button class="dl">Download</button>
          <button class="copy">Copy Link</button>
        </div>
      `;
      card.querySelector(".dl").onclick = async () => {
        try {
          const b = await fetch(raw).then((r) => r.blob());
          const a = document.createElement("a");
          a.href = URL.createObjectURL(b);
          a.download = f.name;
          a.click();
          URL.revokeObjectURL(a.href);
        } catch {}
      };
      card.querySelector(".copy").onclick = () => {
        navigator.clipboard.writeText(raw).then(() => alert("Link copied!"));
      };
      container.appendChild(card);
      items.push({ el: card, file: f });
    }
  }

  function filter() {
    const q = (search && search.value) ? search.value.toLowerCase() : "";
    items.forEach((i) => {
      i.el.style.display = matchesQuery(i.el.dataset.name, q) ? "block" : "none";
    });
  }

  search?.addEventListener("input", filter);
  sort?.addEventListener("change", filter);
  zipBtn?.addEventListener("click", async () => {
    const JSZip = window && window.JSZip;
    if (!JSZip) return;
    const zip = new JSZip();
    for (const i of items) {
      try {
        const b = await fetch(i.file.download_url).then((r) => r.blob());
        zip.file(i.file.name, b);
      } catch {}
    }
    const blob = await zip.generateAsync({ type: "blob" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "sloth_extensions.zip";
    a.click();
  });

  await load();
}

// Only run the DOM-bound initializer in a browser; importing this module in
// Node (e.g. for unit tests) must remain side-effect free.
if (typeof document !== "undefined") {
  initExtensions();
}
