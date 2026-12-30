const q = document.getElementById("q");
const statusEl = document.getElementById("status");
const results = document.getElementById("results");
let controller;

document.getElementById("form").addEventListener("submit", (e) => {
  e.preventDefault(); // stop the page from reloading
  controller?.abort(); // cancel any request still running
  results.replaceChildren();
  statusEl.textContent = "";

  const term = q.value.trim();
  if (term) search(term);
});

async function search(term) {
  controller = new AbortController();
  statusEl.textContent = "Searching...";
  try {
    const res = await fetch(`/api/search?query=${encodeURIComponent(term)}`, {
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const items = await res.json();

    results.replaceChildren(
      ...items.map((item) => {
        const li = document.createElement("li");
        li.textContent = item.name;
        return li;
      }),
    );
    statusEl.textContent = items.length ? "" : "No results";
  } catch (err) {
    if (err.name !== "AbortError") {
      console.error(err);
      statusEl.textContent = "Search failed";
    }
  }
}
