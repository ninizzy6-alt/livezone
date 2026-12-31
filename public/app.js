const state = {
  matches: [],
  filter: "All",
  xp: Number(localStorage.getItem("livezone-xp") || 0),
  communities: JSON.parse(localStorage.getItem("livezone-communities") || "[]"),
  clips: JSON.parse(localStorage.getItem("livezone-clips") || "[]"),
};

const defaults = [
  { name: "Football Fans", sport: "Football", members: "12.4k", description: "Match discussion, predictions and club banter." },
  { name: "Hoops Central", sport: "Basketball", members: "8.1k", description: "Daily basketball scores and post-game analysis." },
  { name: "Cricket Club", sport: "Cricket", members: "6.7k", description: "Live Test, T20 and ODI conversation." },
];

function initials(name) {
  return name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase();
}

function getHashView() {
  const hash = location.hash.replace("#", "");
  return document.getElementById(hash) ? hash : "home";
}

function showView(view) {
  document.queryState = view;
  document.querySelectorAll(".view").forEach((element) => element.classList.toggle("active", element.id === view));
  document.querySelectorAll(".nav-item").forEach((element) => element.classList.toggle("active", element.dataset.view === view));
  if (view === "home" || view === "live" || view === "communities" || view === "clips" || view === "studio" || view === "legal") {
    history.replaceState(null, "", `#${view}`);
  }
  document.querySelector(".sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function matchCard(match) {
  return `
    <article class="match-card" data-match="${match.id}">
      <div class="match-meta"><span>${match.sport} · ${match.league}</span><span class="live-badge">${match.status}</span></div>
      <div class="teams">
        <div class="team-row"><span class="team-badge">${initials(match.home)}</span><strong>${match.home}</strong><span class="score">${match.homeScore}</span></div>
        <div class="team-row"><span class="team-badge">${initials(match.away)}</span><strong>${match.away}</strong><span class="score">${match.awayScore}</span></div>
      </div>
      <div class="minute">${match.minute} played</div>
    </article>`;
}

function renderMatches() {
  const featured = state.matches.slice(0, 4).map(matchCard).join("");
  document.querySelector("#featuredMatches").innerHTML = featured || "<p>Loading matches...</p>";
  const filtered = state.filter === "All" ? state.matches : state.matches.filter((match) => match.sport === state.filter);
  document.querySelector("#liveMatches").innerHTML = filtered.map(matchCard).join("") || "<p>No matches in this sport yet.</p>";
}

async function loadMatches() {
  let matches = [];
  if (window.LIVEZONE_API_AVAILABLE) {
    try {
      const response = await fetch("./api/matches");
      if (!response.ok) throw new Error("API unavailable");
      const payload = await response.json();
      matches = payload.data;
    } catch {
      matches = [];
    }
  }
  if (matches.length === 0) {
    matches = [
      { id: 1, sport: "Football", league: "Premier League", home: "North London", away: "Manchester", homeScore: 2, awayScore: 1, minute: "72'", status: "LIVE" },
      { id: 2, sport: "Basketball", league: "Metro League", home: "City Bears", away: "Coast Stars", homeScore: 88, awayScore: 84, minute: "Q4", status: "LIVE" },
      { id: 3, sport: "Cricket", league: "World Cup", home: "Redbacks", away: "Blue Lions", homeScore: "184/4", awayScore: "Yet to bat", minute: "28.2", status: "LIVE" },
      { id: 4, sport: "Hockey", league: "National League", home: "Frost", away: "Thunder", homeScore: 3, awayScore: 2, minute: "12:40", status: "LIVE" },
    ];
  }
  state.matches = matches;
  renderMatches();
  const sports = ["All", ...new Set(matches.map((match) => match.sport))];
  document.querySelector("#sportFilters").innerHTML = sports.map((sport) =>
    `<button class="filter ${sport === state.filter ? "active" : ""}" data-sport="${sport}" type="button">${sport}</button>`
  ).join("");
}

function renderCommunities() {
  const communities = [...defaults, ...state.communities];
  document.querySelector("#communityGrid").innerHTML = communities.map((community, index) => `
    <article class="community-card">
      <div class="community-icon">${initials(community.name)}</div>
      <h3>${community.name}</h3>
      <p>${community.description}</p>
      <button class="primary join-community" data-index="${index}" type="button">${community.joined ? "Joined" : `Join · ${community.members || "New"}`}</button>
    </article>`).join("");
}

function renderClips() {
  const clips = [
    { title: "Last-minute winner", category: "Football", meta: "2.4k views" },
    { title: "Quarter-four comeback", category: "Basketball", meta: "1.8k views" },
    ...state.clips,
  ];
  document.querySelector("#clipGrid").innerHTML = clips.map((clip) => `
    <article class="clip-card">
      <span class="eyebrow">${clip.category}</span>
      <h3>${clip.title}</h3>
      <p>${clip.meta || "Saved locally"}</p>
    </article>`).join("");
}

function toast(message) {
  const element = document.querySelector("#toast");
  element.textContent = message;
  element.classList.add("show");
  setTimeout(() => element.classList.remove("show"), 2200);
}

function addXp(amount) {
  state.xp += amount;
  localStorage.setItem("livezone-xp", String(state.xp));
  document.querySelector("#levelValue").textContent = String(Math.floor(state.xp / 100) + 1);
  toast(`+${amount} XP`);
}

document.querySelectorAll(".nav-item").forEach((button) => button.addEventListener("click", () => showView(button.dataset.view)));
document.querySelectorAll("[data-go]").forEach((button) => button.addEventListener("click", () => showView(button.dataset.go)));
window.addEventListener("hashchange", () => showView(getHashView()));
document.querySelector("#mobileMenu").addEventListener("click", () => document.querySelector(".sidebar").classList.toggle("open"));
document.querySelector("#themeToggle").addEventListener("click", () => document.body.classList.toggle("light"));

document.querySelector("#sportFilters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-sport]");
  if (!button) return;
  state.filter = button.dataset.sport;
  document.querySelectorAll(".filter").forEach((filter) => filter.classList.toggle("active", filter === button));
  renderMatches();
});

document.querySelector("#communityGrid").addEventListener("click", (event) => {
  const button = event.target.closest(".join-community");
  if (!button) return;
  button.textContent = "Joined";
  addXp(25);
});

document.querySelector("#createCommunity").addEventListener("click", () => {
  const name = prompt("Community name");
  if (!name) return;
  state.communities.push({ name, sport: "Community", members: "New", description: "A newly created fan community." });
  localStorage.setItem("livezone-communities", JSON.stringify(state.communities));
  renderCommunities();
  toast("Community created");
});

let cameraStream;
document.querySelector("#cameraToggle").addEventListener("click", async (event) => {
  const card = document.querySelector(".camera-card");
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
    card.classList.remove("live");
    event.target.textContent = "Enable camera";
    return;
  }
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    document.querySelector("#camera").srcObject = cameraStream;
    card.classList.add("live");
    event.target.textContent = "Disable camera";
  } catch (error) {
    toast(error.message || "Camera access was denied");
  }
});

document.querySelector("#saveClip").addEventListener("click", () => {
  const title = document.querySelector("#clipTitle").value.trim();
  if (!title) {
    toast("Add a clip title first");
    return;
  }
  state.clips.push({ title, category: document.querySelector("#clipCategory").value });
  localStorage.setItem("livezone-clips", JSON.stringify(state.clips));
  document.querySelector("#clipTitle").value = "";
  renderClips();
  addXp(10);
  showView("clips");
});

document.querySelector("#searchInput").addEventListener("input", (event) => {
  const query = event.target.value.trim().toLowerCase();
  if (!query) { renderCommunities(); return; }
  const matching = [...defaults, ...state.communities].filter((community) =>
    `${community.name} ${community.sport}`.toLowerCase().includes(query)
  );
  document.querySelector("#communityGrid").innerHTML = matching.map((community) => `
    <article class="community-card">
      <div class="community-icon">${initials(community.name)}</div>
      <h3>${community.name}</h3>
      <p>${community.description}</p>
      <button class="primary join-community" type="button">Join</button>
    </article>`).join("") || "<p>No communities found.</p>";
});

document.querySelector("#levelValue").textContent = String(Math.floor(state.xp / 100) + 1);
renderCommunities();
renderClips();
loadMatches();
showView(getHashView());
