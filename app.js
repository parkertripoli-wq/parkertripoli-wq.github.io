const REPO = "parkertripoli-wq/parkertripoli-wq.github.io";
const PATH = "extensions";
const API = `https://api.github.com/repos/${REPO}/contents/${PATH}`;
const container = document.getElementById("extensions");
const search = document.getElementById("search");
const sort = document.getElementById("sort");
const zipBtn = document.getElementById("zipAll");

let items = [];

function parseMeta(text) {
  const meta = {};
  (text.match(/@(\w+)\s+(.+)/g) || []).forEach((l) => {
    const [, k, v] = l.match(/@(\w+)\s+(.+)/);
    meta[k] = v;
  });
  return meta;
}

fetch(API)
  .then((r) => r.json())
  .then(async (files) => {
    container.innerHTML = "";
    for (const f of files.filter((x) => x.name.endsWith(".js"))) {
      const raw = f.download_url;
      const text = await fetch(raw).then((r) => r.text());
      const meta = parseMeta(text);

      const card = document.createElement("div");
      card.className = "extension";
      card.dataset.name = (meta.name || f.name).toLowerCase();
      card.dataset.size = f.size;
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

      card.querySelector(".dl").onclick = async () => {
        const b = await fetch(raw).then((r) => r.blob());
        const a = document.createElement("a");
        a.href = URL.createObjectURL(b);
        a.download = f.name;
        a.click();
        URL.revokeObjectURL(a.href);
      };

      card.querySelector(".copy").onclick = () => {
        navigator.clipboard.writeText(raw);
        alert("Link copied!");
      };

      container.appendChild(card);
      items.push({ el: card, file: f });
    }
  });

search.oninput = () => filter();
sort.onchange = () => filter();

function filter() {
  const q = search.value.toLowerCase();
  items.forEach((i) => {
    i.el.style.display = i.el.dataset.name.includes(q) ? "block" : "none";
  });
}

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
