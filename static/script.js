const q = document.getElementById("q");

document.getElementById("form").addEventListener("submit", (e) => {
  e.preventDefault(); // stop the page from reloading

  const term = q.value.trim();
  if (term) navigation.navigate(`/search?query=${term}`);
});
