const apiKey = "123";
const leagueIds = [
  { id: 4334, name: "Ligue 1" },
  { id: 4387, name: "NBA" },
  { id: 4464, name: "ATP Tennis" },
  { id: 4391, name: "Formula 1" },
  { id: 4394, name: "Top 14" }
];

async function fetchPastEvents(leagueId) {
  try {
    const url = `https://www.thesportsdb.com/api/v1/json/${apiKey}/eventspastleague.php?id=${leagueId}`;
    const r = await fetch(url);
    const json = await r.json();
    return json.events || [];
  } catch (err) {
    console.error(err);
    return [];
  }
}

async function loadCombinedNews(limit = 10) {
  const promises = leagueIds.map(l => fetchPastEvents(l.id));
  const results = await Promise.all(promises);
  let events = results.flat().filter(e => e.dateEvent);
  events = events.map(e => {
    e._date = new Date(e.dateEvent + (e.strTime ? "T" + e.strTime : ""));
    return e;
  });
  events.sort((a, b) => (b._date?.getTime() || 0) - (a._date?.getTime() || 0));
  return events.slice(0, limit);
}

function makeCardForEvent(e) {
  const thumb = e.strThumb || "images/default.jpg";
  const home = e.strHomeTeam || "";
  const away = e.strAwayTeam || "";
  const score = (e.intHomeScore != null && e.intAwayScore != null)
    ? `${e.intHomeScore} - ${e.intAwayScore}` : "—";
  const league = e.strLeague || "";
  const date = e.dateEvent || "";
  const title = e.strEvent || `${home} vs ${away}`;

  return `
    <div class="card">
      <img src="${thumb}" alt="${title}">
      <h3>${title}</h3>
      <p style="font-size:0.9em;color:#ccc;margin:0 10px 8px">${league} • ${date}</p>
      <p style="margin:0 10px 12px;color:#ddd"><strong>Score :</strong> ${score}</p>
    </div>
  `;
}

async function renderNews() {
  const container = document.getElementById("news-container");
  container.innerHTML = "<p style='color:#ccc'>Chargement des actualités...</p>";
  const events = await loadCombinedNews(10);
  if (!events.length) {
    container.innerHTML = "<p>Aucune actualité trouvée.</p>";
    return;
  }
  container.innerHTML = events.map(makeCardForEvent).join("");
}

document.addEventListener("DOMContentLoaded", renderNews);
