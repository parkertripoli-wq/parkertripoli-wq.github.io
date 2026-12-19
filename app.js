/**
 * Sloth Web Extensions Hub - Main Application Logic
 * Handles extension loading, search, sorting, and download functionality.
 */

const REPO = "parkertripoli-wq/parkertripoli-wq.github.io";
const PATH = "extensions";
const API = `https://api.github.com/repos/${REPO}/contents/${PATH}`;

const container = document.getElementById("extensions");
const search = document.getElementById("search");
const sort = document.getElementById("sort");
const zipBtn = document.getElementById("zipAll");

let items = [];

/**
 * Parses metadata comments from extension source code.
 * Expected format: @key value
 */
function parseMeta(text) {
  const meta = {};
  const matches = text.match(/@(\w+)\s+(.+)/g) || [];
  for (const line of matches) {
    const match = line.match(/@(\w+)\s+(.+)/);
    if (match) {
      const [, key, value] = match;
      meta[key] = value;
    }
  }
  return meta;
}

/**
 * Creates an extension card DOM element.
 */
function createExtensionCard(file, meta) {
  const card = document.createElement("div");
  card.className = "extension";
  card.dataset.name = (meta.name || file.name).toLowerCase();
  card.dataset.size = file.size;
  card.dataset.date = file.sha;

  card.innerHTML = `
    <span class="badge">${meta.version || "v1"}</span>
    <h3>${meta.name || file.name.replace(".js", "")}</h3>
    <p>${meta.description || "Official Sloth Web extension."}</p>
    <div class="meta">
      🧾 ${(file.size / 1024).toFixed(1)} KB · 🕒 ${new Date().toLocaleDateString()}
    </div>
    <div class="actions">
      <button class="dl">Download</button>
      <button class="copy">Copy Link</button>
    </div>
  `;

  // Download button handler
  card.querySelector(".dl").onclick = async () => {
    try {
      const blob = await fetch(file.download_url).then((r) => r.blob());
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = file.name;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (err) {
      console.error("Download failed:", err);
      alert("Failed to download extension");
    }
  };

  // Copy link button handler
  card.querySelector(".copy").onclick = () => {
    navigator.clipboard.writeText(file.download_url);
    alert("Link copied!");
  };

  return card;
}

/**
 * Filters extensions based on search query.
 */
function filter() {
  const query = search.value.toLowerCase();
  items.forEach((item) => {
    item.el.style.display = item.el.dataset.name.includes(query) ? "block" : "none";
  });
}

/**
 * Downloads all extensions as a ZIP file.
 */
async function downloadAll() {
  const JSZip = window.JSZip;
  if (!JSZip) {
    alert("JSZip not loaded");
    return;
  }

  const zip = new JSZip();
  try {
    for (const item of items) {
      const blob = await fetch(item.file.download_url).then((r) => r.blob());
      zip.file(item.file.name, blob);
    }
    const blob = await zip.generateAsync({ type: "blob" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "sloth_extensions.zip";
    a.click();
  } catch (err) {
    console.error("ZIP generation failed:", err);
    alert("Failed to create ZIP");
  }
}

/**
 * Initializes the background particle animation.
 */
function initBackground() {
  const canvas = document.getElementById("bg");
  const ctx = canvas.getContext("2d");
  let width, height;
  const particles = [];

  function resize() {
    width = canvas.width = innerWidth;
    height = canvas.height = innerHeight;
  }

  addEventListener("resize", resize);
  resize();

  for (let i = 0; i < 140; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 1,
    });
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;
      ctx.fillStyle = "rgba(0, 246, 255, 0.7)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }

  draw();
}

/**
 * Fetches and renders extensions from GitHub API.
 */
async function loadExtensions() {
  container.innerHTML = "";
  try {
    const response = await fetch(API);
    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }
    const files = await response.json();

    for (const file of files.filter((f) => f.name.endsWith(".js"))) {
      try {
        const text = await fetch(file.download_url).then((r) => r.text());
        const meta = parseMeta(text);

        const card = createExtensionCard(file, meta);
        container.appendChild(card);
        items.push({ el: card, file });
      } catch (err) {
        console.error(`Failed to load ${file.name}:`, err);
      }
    }
  } catch (err) {
    console.error("Failed to fetch extensions:", err);
    container.innerHTML = '<p class="error">Failed to load extensions. Please try again later.</p>';
  }
}

// Event listeners
search.oninput = filter;
sort.onchange = filter;
zipBtn.onclick = downloadAll;

// Initialize
loadExtensions();
initBackground();