const statusEl = document.getElementById("status");
const results = document.getElementById("results");

const params = new URLSearchParams(window.location.search);
const term = params.get("query")?.trim();

let controller;

async function search(term) {
  // Abort any previous request
  controller?.abort();

  controller = new AbortController();

  statusEl.textContent = "Searching...";
  results.replaceChildren();

  try {
    const res = await fetch(`/api/search?query=${encodeURIComponent(term)}`, {
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const items = await res.json();

    if (!Array.isArray(items)) {
      throw new Error("Invalid API response");
    }

    const fragment = document.createDocumentFragment();

    for (const item of items) {
      const li = document.createElement("li");
      li.textContent = item.name ?? "Unnamed result";
      fragment.appendChild(li);
    }

    results.replaceChildren(fragment);

    statusEl.textContent = items.length ? "" : "No results";
  } catch (err) {
    if (err.name === "AbortError") return;

    console.error(err);
    statusEl.textContent = "Search failed";
  }
}

// Execute search if a query exists
if (term) {
  search(term);
} else {
  statusEl.textContent = "Enter a search query";
}
