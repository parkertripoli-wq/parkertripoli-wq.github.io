/// <reference types="./types.d.ts" />

/** @type {string} */
const REPO = "parkertripoli-wq/parkertripoli-wq.github.io";
/** @type {string} */
const PATH = "extensions";
/** @type {string} */
const API = `https://api.github.com/repos/${REPO}/contents/${PATH}`;
const container = document.getElementById("extensions");
const search = /** @type {HTMLInputElement | null} */ (document.getElementById("search"));
const sort = document.getElementById("sort");
const zipBtn = document.getElementById("zipAll");

/** @type {ExtensionItem[]} */
let items = [];

/**
 * Parses extension metadata from JS file comment headers.
 * @param {string} text - The extension file content
 * @returns {ExtensionMeta} Parsed metadata object
 */
function parseMeta(text) {
/** @type {Record<string, string>} */
  const meta = {};
  const matches = text.match(/@(\w+)\s+(.+)/g) || [];
  matches.forEach((l) => {
    const parts = l.match(/@(\w+)\s+(.+)/);
    if (parts) {
      const [, k, v] = parts;
      meta[k] = v;
    }
  });
  return meta;
}

if (container) {
  fetch(API)
    .then((r) => r.json())
    .then(async (files) => {
      container.innerHTML = "";
      for (const f of /** @type {ExtensionFile[]} */ (files).filter((x) => x.name.endsWith(".js"))) {
        const raw = f.download_url;
        const text = await fetch(raw).then((r) => r.text());
        const meta = parseMeta(text);

        const card = document.createElement("div");
        card.className = "extension";
        card.dataset.name = (meta.name || f.name).toLowerCase();
        card.dataset.size = String(f.size);
        card.dataset.date = f.sha;

        card.innerHTML = `
          <span class="badge">${meta.version || "v1"}</span>
          <h3>${meta.name || f.name.replace(".js", "")}</h3>
          <p>${meta.description || "Official Sloth Web extension."}</p>
          <div class="meta">
            🧾 ${(f.size / 1024).toFixed(1)} KB · 🕒 ${new Date(
              f.git_url ? Date.now() : Date.now()
            ).toLocaleDateString()}
          </div>
          <div class="actions">
            <button class="dl">Download</button>
            <button class="copy">Copy Link</button>
          </div>
        `;

        const dlBtn = /** @type {HTMLButtonElement} */ (card.querySelector(".dl"));
        if (dlBtn) {
          dlBtn.onclick = async () => {
            const b = await fetch(raw).then((r) => r.blob());
            const a = document.createElement("a");
            a.href = URL.createObjectURL(b);
            a.download = f.name;
            a.click();
            URL.revokeObjectURL(a.href);
          };
        }

        const copyBtn = /** @type {HTMLButtonElement} */ (card.querySelector(".copy"));
        if (copyBtn) {
          copyBtn.onclick = () => {
            navigator.clipboard.writeText(raw);
            alert("Link copied!");
          };
        }

        container.appendChild(card);
        items.push({ el: card, file: f });
      }
    });
}

if (search) {
  search.oninput = () => filter();
}
if (sort) {
  sort.onchange = () => filter();
}

function filter() {
  const q = (search && search.value) || "";
  items.forEach((i) => {
    const name = i.el.dataset.name || "";
    i.el.style.display = name.includes(q) ? "block" : "none";
  });
}

if (zipBtn) {
  zipBtn.onclick = async () => {
    const zip = new JSZip();
    for (const i of items) {
      const b = await fetch(i.file.download_url).then((r) => r.blob());
      zip.file(i.file.name, b);
    }
    const blob = await zip.generateAsync({ type: "blob" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "sloth_extensions.zip";
    a.click();
  };
}
