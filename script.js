const GAME_MODES = ["uhc", "sword", "axe", "neth-pot", "dia-pot", "smp", "crystal", "spear mace"];
const GAMEMODE_INFO = {
  "uhc": {
    title: "UHC",
    meaning: "Ultra Hardcore-style PvP where resource management, bow aim, and melee consistency all matter.",
    details: ["Balanced ranged + melee duels", "Strong game sense and positioning", "Punishes over-aggression"]
  },
  "sword": {
    title: "Sword",
    meaning: "Classic sword-only duels focused on combos, spacing, and clean hit timing.",
    details: ["Combo control and strafing", "Rodless pure melee mechanics", "Strong movement discipline"]
  },
  "axe": {
    title: "Axe",
    meaning: "High-damage, low-forgiveness PvP emphasizing timing, crit windows, and shield pressure.",
    details: ["Heavy-hit punish style", "Precise cooldown timing", "Great at short exchanges"]
  },
  "neth-pot": {
    title: "Neth-Pot",
    meaning: "Netherite potion duels where healing management and trading efficiency decide fights.",
    details: ["Potion and refill control", "Sustain over long fights", "Smart engagement pacing"]
  },
  "dia-pot": {
    title: "Dia-Pot",
    meaning: "Diamond armor potion PvP focused on consistency, healing cycles, and controlled aggression.",
    details: ["Classic pot trade management", "Clean spacing and combo resets", "Strong sustain decision-making"]
  },
  "smp": {
    title: "SMP",
    meaning: "Survival-based combat that combines PvP mechanics with practical fight adaptation.",
    details: ["Versatile combat decisions", "Resource and terrain awareness", "Strong clutch potential"]
  },
  "crystal": {
    title: "Crystal",
    meaning: "End crystal PvP centered on explosive placement speed, timing, and prediction.",
    details: ["Fast click + placement rhythm", "High burst damage awareness", "Reads enemy movement quickly"]
  },
  "spear mace": {
    title: "Spear Mace",
    meaning: "Modern weapon duels built on burst timing, spacing, and risk-reward punish windows.",
    details: ["Precise engage/disengage timing", "Capitalizes on openings", "Strong micro-positioning"]
  }
};
const TIER_VALUES = {
  Omega: 7,
  S: 6,
  A: 5,
  B: 4,
  C: 3,
  D: 2,
  Unranked: 1
};
const TIER_OPTIONS = Object.keys(TIER_VALUES);
const STORAGE_KEY = "mc_tiers_players_v1";
const REMOTE_API_KEY = "lafriends_remote_api_url";
const DEFAULT_REMOTE_API_URL = "http://localhost:3000";
const ADMIN_PASSWORD = "admin123";

const defaultPlayers = [
  { name: "RaptorPvP", tiers: { "uhc": "A", "sword": "S", "axe": "B", "neth-pot": "A", "smp": "B", "crystal": "A", "spear mace": "C" } },
  { name: "ClutchNova", tiers: { "uhc": "S", "sword": "A", "axe": "A", "neth-pot": "S", "smp": "A", "crystal": "B", "spear mace": "B" } },
  { name: "HexBlaze", tiers: { "uhc": "B", "sword": "B", "axe": "A", "neth-pot": "C", "smp": "A", "crystal": "S", "spear mace": "Omega" } },
  { name: "TitanMine", tiers: { "uhc": "C", "sword": "B", "axe": "S", "neth-pot": "B", "smp": "S", "crystal": "A", "spear mace": "A" } }
];

let players = [];
let remoteApiUrl = localStorage.getItem(REMOTE_API_KEY) || DEFAULT_REMOTE_API_URL;

const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");
const playersTable = document.getElementById("playersTable");
const resultCount = document.getElementById("resultCount");
const modeChips = document.getElementById("modeChips");
const tabButtons = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");
const tabsBar = document.querySelector(".tabs-bar");
const tabBubble = document.getElementById("tabBubble");

const loginBlock = document.getElementById("loginBlock");
const adminControls = document.getElementById("adminControls");
const adminPassword = document.getElementById("adminPassword");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");

const addPlayerForm = document.getElementById("addPlayerForm");
const editPlayerForm = document.getElementById("editPlayerForm");
const playerSelect = document.getElementById("playerSelect");
const tierInputs = document.getElementById("tierInputs");
const removePlayerBtn = document.getElementById("removePlayerBtn");
const profileModal = document.getElementById("profileModal");
const profileName = document.getElementById("profileName");
const profileRank = document.getElementById("profileRank");
const profileBestMode = document.getElementById("profileBestMode");
const profileCurrentTiers = document.getElementById("profileCurrentTiers");
const profilePeakTiers = document.getElementById("profilePeakTiers");
const closeProfileBtn = document.getElementById("closeProfileBtn");
const syncApiUrlInput = document.getElementById("syncApiUrl");
const saveSyncUrlBtn = document.getElementById("saveSyncUrlBtn");
const pullRemoteBtn = document.getElementById("pullRemoteBtn");
const syncStatus = document.getElementById("syncStatus");
const gamemodeCards = document.getElementById("gamemodeCards");
const gamemodeModal = document.getElementById("gamemodeModal");
const gamemodeTitle = document.getElementById("gamemodeTitle");
const gamemodeMeaning = document.getElementById("gamemodeMeaning");
const gamemodeDetails = document.getElementById("gamemodeDetails");
const closeGamemodeBtn = document.getElementById("closeGamemodeBtn");

function createUnrankedTiers() {
  return Object.fromEntries(GAME_MODES.map((mode) => [mode, "Unranked"]));
}

function normalizePlayer(player) {
  const tiers = { ...createUnrankedTiers(), ...(player?.tiers || {}) };
  const peaks = { ...tiers, ...(player?.peaks || {}) };
  return {
    name: String(player?.name || "Unknown"),
    tiers,
    peaks
  };
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#39;");
}

function getApiBase() {
  return String(remoteApiUrl || "").trim().replace(/\/+$/, "");
}

function setSyncStatus(message) {
  if (!syncStatus) return;
  syncStatus.textContent = message;
}

async function fetchRemotePlayers() {
  const apiBase = getApiBase();
  if (!apiBase) return null;

  try {
    const response = await fetch(`${apiBase}/api/players`, {
      method: "GET",
      headers: { "Accept": "application/json" }
    });
    if (!response.ok) return null;

    const payload = await response.json();
    const remotePlayers = Array.isArray(payload) ? payload : payload?.players;
    if (!Array.isArray(remotePlayers)) return null;
    return remotePlayers.map(normalizePlayer);
  } catch {
    return null;
  }
}

async function pushRemotePlayers(nextPlayers = players) {
  const apiBase = getApiBase();
  if (!apiBase) return false;

  try {
    const response = await fetch(`${apiBase}/api/players`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({ players: nextPlayers })
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function loadPlayers() {
  const remotePlayers = await fetchRemotePlayers();
  if (Array.isArray(remotePlayers)) {
    setSyncStatus(`Sync status: connected to ${getApiBase()}`);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(remotePlayers));
    try {
      await window.PlayerDB.setPlayers(remotePlayers);
    } catch {
      // continue with local fallback
    }
    return remotePlayers;
  }

  setSyncStatus(`Sync status: API offline, using local data`);

  try {
    const fromDb = await window.PlayerDB.getPlayers();
    if (Array.isArray(fromDb)) {
      return fromDb.map(normalizePlayer);
    }
  } catch {
    // Fallback to local storage.
  }

  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const normalized = parsed.map(normalizePlayer);
        void savePlayers(normalized);
        return normalized;
      }
    } catch {
      // ignore and seed defaults
    }
  }

  const seeded = structuredClone(defaultPlayers).map(normalizePlayer);
  void savePlayers(seeded);
  return seeded;
}

async function savePlayers(nextPlayers = players) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPlayers));
  try {
    await window.PlayerDB.setPlayers(nextPlayers);
  } catch {
    // localStorage remains as fallback persistence
  }

  const pushed = await pushRemotePlayers(nextPlayers);
  if (pushed) {
    setSyncStatus(`Sync status: saved to ${getApiBase()}`);
  } else {
    setSyncStatus(`Sync status: local save only (API unavailable)`);
  }
}

function getTierClass(tier) {
  const key = (tier || "").toLowerCase();
  if (key === "omega") return "rank-omega";
  if (key === "s") return "rank-s";
  if (key === "a") return "rank-a";
  if (key === "b") return "rank-b";
  if (key === "c") return "rank-c";
  return "rank-d";
}

function getRankClass(rankNumber) {
  if (rankNumber === 1) return "rank-pos-1";
  if (rankNumber === 2) return "rank-pos-2";
  if (rankNumber === 3) return "rank-pos-3";
  if (rankNumber <= 10) return "rank-pos-top10";
  return "rank-pos-default";
}

function calculateOverallTier(player) {
  const scores = GAME_MODES.map((mode) => TIER_VALUES[player.tiers[mode]] || 1);
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;

  if (avg >= 6.5) return "Omega";
  if (avg >= 5.5) return "S";
  if (avg >= 4.5) return "A";
  if (avg >= 3.5) return "B";
  if (avg >= 2.5) return "C";
  return "D";
}

function rankPlayers(list) {
  return [...list].sort((a, b) => {
    const aScore = GAME_MODES.reduce((sum, mode) => sum + (TIER_VALUES[a.tiers[mode]] || 1), 0);
    const bScore = GAME_MODES.reduce((sum, mode) => sum + (TIER_VALUES[b.tiers[mode]] || 1), 0);
    if (bScore !== aScore) return bScore - aScore;
    return a.name.localeCompare(b.name);
  });
}

function renderModeChips() {
  modeChips.innerHTML = "";
  GAME_MODES.forEach((mode) => {
    const chip = document.createElement("span");
    chip.className = "mode-chip";
    chip.textContent = mode.toUpperCase();
    modeChips.appendChild(chip);
  });
}

function renderGamemodeCards() {
  if (!gamemodeCards) return;
  gamemodeCards.innerHTML = "";

  GAME_MODES.forEach((mode) => {
    const info = GAMEMODE_INFO[mode];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gamemode-card-btn";
    btn.dataset.mode = mode;
    btn.innerHTML = `
      <h3>${info?.title || mode.toUpperCase()}</h3>
      <p>${info?.meaning || "No description available."}</p>
    `;
    gamemodeCards.appendChild(btn);
  });
}

function openGamemodeModal(mode) {
  const info = GAMEMODE_INFO[mode];
  if (!info || !gamemodeModal) return;

  const rankedForMode = [...players]
    .sort((a, b) => {
      const aTier = a.tiers?.[mode] || "Unranked";
      const bTier = b.tiers?.[mode] || "Unranked";
      const aScore = TIER_VALUES[aTier] || 1;
      const bScore = TIER_VALUES[bTier] || 1;
      if (bScore !== aScore) return bScore - aScore;
      return a.name.localeCompare(b.name);
    })
    .map((player, index) => {
      const tier = player.tiers?.[mode] || "Unranked";
      return `
        <div class="gamemode-player-row">
          <span class="gamemode-player-name">#${index + 1} ${escapeHtml(player.name)}</span>
          <span class="badge gamemode-tier-badge ${getTierClass(tier)}">${tier}</span>
        </div>
      `;
    })
    .join("");

  gamemodeTitle.textContent = info.title;
  gamemodeMeaning.textContent = info.meaning;
  gamemodeDetails.innerHTML = `
    <h3>Playstyle Notes</h3>
    <div class="profile-tier-list">
      ${info.details.map((line) => `<div class="profile-tier-pill"><span>${line}</span></div>`).join("")}
    </div>
    <h3 class="gamemode-players-title">Player Tiers (${info.title})</h3>
    <div class="gamemode-player-list">
      ${rankedForMode || "<div class=\"gamemode-player-row\"><span>No players found.</span></div>"}
    </div>
  `;

  gamemodeModal.classList.remove("hidden");
  gamemodeModal.setAttribute("aria-hidden", "false");
}

function closeGamemodeModal() {
  if (!gamemodeModal) return;
  gamemodeModal.classList.add("hidden");
  gamemodeModal.setAttribute("aria-hidden", "true");
}

function renderTable() {
  const filtered = getFilteredPlayers();

  playersTable.innerHTML = "";
  resultCount.textContent = `${filtered.length} Players`;

  if (!filtered.length) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td colspan="${GAME_MODES.length + 2}">No players found for your search.</td>`;
    playersTable.appendChild(tr);
    renderSearchResults(filtered);
    return;
  }

  filtered.forEach((player, index) => {
    const row = document.createElement("tr");
    const rankNumber = index + 1;

    const modeCells = GAME_MODES.map((mode) => {
      const tier = player.tiers[mode] || "Unranked";
      const peak = player.peaks?.[mode] || tier;
      return `<td><span class="badge has-peak ${getTierClass(tier)}" data-peak="Peak: ${peak}" title="Peak: ${peak}">${tier}</span></td>`;
    }).join("");

    row.innerHTML = `
      <td><span class="badge rank-highlight ${getRankClass(rankNumber)}">#${rankNumber}</span></td>
      <td><button class="player-name-btn" type="button" data-player="${escapeHtml(player.name)}">${escapeHtml(player.name)}</button></td>
      ${modeCells}
    `;

    playersTable.appendChild(row);
  });

  renderSearchResults(filtered);
}

function getFilteredPlayers() {
  const q = searchInput.value.trim().toLowerCase();
  return rankPlayers(players).filter((player) => player.name.toLowerCase().includes(q));
}

function renderSearchResults(filtered) {
  searchResults.innerHTML = "";

  if (!filtered.length) {
    searchResults.innerHTML = `<p class="empty-search">No players matched your search.</p>`;
    return;
  }

  filtered.forEach((player, index) => {
    const card = document.createElement("article");
    const rankNumber = index + 1;
    const bestMode = GAME_MODES
      .slice()
      .sort((a, b) => (TIER_VALUES[player.tiers[b]] || 1) - (TIER_VALUES[player.tiers[a]] || 1))[0];
    const tiersMarkup = GAME_MODES.map((mode) => {
      const tier = player.tiers[mode] || "Unranked";
      const peak = player.peaks?.[mode] || tier;
      return `
        <div class="search-tier-pill">
          <span class="search-tier-mode">${mode.toUpperCase()}</span>
          <span class="badge has-peak ${getTierClass(tier)}" data-peak="Peak: ${peak}" title="Peak: ${peak}">${tier}</span>
        </div>
      `;
    }).join("");

    card.className = "search-result-item";
    card.innerHTML = `
      <div class="search-result-head">
        <span class="badge rank-highlight ${getRankClass(rankNumber)}">#${rankNumber}</span>
        <h3>${player.name}</h3>
      </div>
      <p class="search-meta">Best mode: ${bestMode.toUpperCase()} (${player.tiers[bestMode] || "Unranked"})</p>
      <div class="search-tier-grid">${tiersMarkup}</div>
    `;
    searchResults.appendChild(card);
  });
}

function renderPlayerSelect() {
  playerSelect.innerHTML = "";
  players
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((player) => {
      const option = document.createElement("option");
      option.value = player.name;
      option.textContent = player.name;
      playerSelect.appendChild(option);
    });

  if (players.length) {
    playerSelect.disabled = false;
    removePlayerBtn.disabled = false;
    playerSelect.value = players[0].name;
    renderTierInputs(players[0].name);
    return;
  }

  playerSelect.disabled = true;
  removePlayerBtn.disabled = true;
  tierInputs.innerHTML = "";
}

function renderTierInputs(playerName) {
  const selected = players.find((p) => p.name === playerName);
  if (!selected) {
    tierInputs.innerHTML = "";
    return;
  }

  tierInputs.innerHTML = "";
  GAME_MODES.forEach((mode) => {
    const wrap = document.createElement("div");

    const label = document.createElement("label");
    label.setAttribute("for", `tier-${mode}`);
    label.textContent = mode.toUpperCase();

    const select = document.createElement("select");
    select.name = mode;
    select.id = `tier-${mode}`;

    TIER_OPTIONS.forEach((tier) => {
      const option = document.createElement("option");
      option.value = tier;
      option.textContent = tier;
      if ((selected.tiers[mode] || "Unranked") === tier) {
        option.selected = true;
      }
      select.appendChild(option);
    });

    wrap.append(label, select);
    tierInputs.appendChild(wrap);
  });
}

function setAdmin(enabled) {
  loginBlock.classList.toggle("hidden", enabled);
  adminControls.classList.toggle("hidden", !enabled);
}

function setActiveTab(tabId) {
  tabContents.forEach((tab) => {
    tab.classList.toggle("hidden", tab.id !== tabId);
  });

  tabButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.tabTarget === tabId);
  });

  updateTabBubble(tabId);
}

function updateTabBubble(tabId) {
  if (!tabsBar || !tabBubble) return;
  const activeButton = Array.from(tabButtons).find((button) => button.dataset.tabTarget === tabId);
  if (!activeButton) return;

  const bubbleX = activeButton.offsetLeft - tabsBar.scrollLeft;
  tabBubble.style.width = `${activeButton.offsetWidth}px`;
  tabBubble.style.transform = `translateX(${bubbleX}px)`;
}

function renderProfileTierGrid(container, title, tiersObject, showPeakTooltip) {
  const items = GAME_MODES.map((mode) => {
    const tier = tiersObject?.[mode] || "Unranked";
    const tooltip = showPeakTooltip ? ` data-peak="Peak: ${tier}" title="Peak: ${tier}"` : "";
    return `
      <div class="profile-tier-pill">
        <span class="search-tier-mode">${mode.toUpperCase()}</span>
        <span class="badge ${showPeakTooltip ? "has-peak" : ""} ${getTierClass(tier)}"${tooltip}>${tier}</span>
      </div>
    `;
  }).join("");

  container.innerHTML = `
    <h3>${title}</h3>
    <div class="profile-tier-list">${items}</div>
  `;
}

function openProfile(playerName) {
  const player = players.find((entry) => entry.name === playerName);
  if (!player) return;

  const ranked = rankPlayers(players);
  const rankNumber = ranked.findIndex((entry) => entry.name === player.name) + 1;
  const bestMode = GAME_MODES
    .slice()
    .sort((a, b) => (TIER_VALUES[player.tiers[b]] || 1) - (TIER_VALUES[player.tiers[a]] || 1))[0];

  profileName.textContent = `${player.name} Profile`;
  profileRank.innerHTML = `<span class="badge rank-highlight ${getRankClass(rankNumber)}">#${rankNumber}</span>`;
  profileBestMode.textContent = `Best mode: ${bestMode.toUpperCase()} (${player.tiers[bestMode] || "Unranked"})`;

  renderProfileTierGrid(profileCurrentTiers, "Current Tiers", player.tiers, false);
  renderProfileTierGrid(profilePeakTiers, "Peak Tiers", player.peaks || player.tiers, true);

  profileModal.classList.remove("hidden");
  profileModal.setAttribute("aria-hidden", "false");
}

function closeProfile() {
  profileModal.classList.add("hidden");
  profileModal.setAttribute("aria-hidden", "true");
}

async function pullLatestFromRemote() {
  const remotePlayers = await fetchRemotePlayers();
  if (!Array.isArray(remotePlayers)) {
    setSyncStatus("Sync status: could not pull latest data");
    return;
  }

  players = remotePlayers;
  await savePlayers(players);
  renderPlayerSelect();
  renderTable();
  setSyncStatus(`Sync status: pulled latest from ${getApiBase()}`);
}

tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setActiveTab(button.dataset.tabTarget);
  });
});

playersTable.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  if (!target.classList.contains("player-name-btn")) return;
  openProfile(target.dataset.player || "");
});

if (gamemodeCards) {
  gamemodeCards.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const card = target.closest(".gamemode-card-btn");
    if (!(card instanceof HTMLElement)) return;
    openGamemodeModal(card.dataset.mode || "");
  });
}

closeProfileBtn.addEventListener("click", closeProfile);
if (closeGamemodeBtn) {
  closeGamemodeBtn.addEventListener("click", closeGamemodeModal);
}

profileModal.addEventListener("click", (event) => {
  if (event.target === profileModal) {
    closeProfile();
  }
});

if (gamemodeModal) {
  gamemodeModal.addEventListener("click", (event) => {
    if (event.target === gamemodeModal) {
      closeGamemodeModal();
    }
  });
}

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !profileModal.classList.contains("hidden")) {
    closeProfile();
  }
  if (gamemodeModal && event.key === "Escape" && !gamemodeModal.classList.contains("hidden")) {
    closeGamemodeModal();
  }
});

window.addEventListener("resize", () => {
  const activeButton = document.querySelector(".tab-btn.active");
  if (!activeButton) return;
  updateTabBubble(activeButton.dataset.tabTarget || "");
});

saveSyncUrlBtn.addEventListener("click", async () => {
  const candidate = String(syncApiUrlInput.value || "").trim();
  if (!candidate) {
    setSyncStatus("Sync status: enter a valid API URL");
    return;
  }

  remoteApiUrl = candidate;
  localStorage.setItem(REMOTE_API_KEY, remoteApiUrl);
  setSyncStatus(`Sync status: API URL saved (${getApiBase()})`);
  await pullLatestFromRemote();
});

pullRemoteBtn.addEventListener("click", () => {
  void pullLatestFromRemote();
});

searchInput.addEventListener("input", renderTable);

loginBtn.addEventListener("click", () => {
  if (adminPassword.value === ADMIN_PASSWORD) {
    setAdmin(true);
    adminPassword.value = "";
  } else {
    alert("Wrong password.");
  }
});

logoutBtn.addEventListener("click", () => {
  setAdmin(false);
});

addPlayerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(addPlayerForm);
  const rawName = formData.get("name");
  const name = String(rawName || "").trim();
  if (!name) return;

  const exists = players.some((p) => p.name.toLowerCase() === name.toLowerCase());
  if (exists) {
    alert("A player with that name already exists.");
    return;
  }

  const tiers = createUnrankedTiers();
  const peaks = createUnrankedTiers();
  players.push({ name, tiers, peaks });

  savePlayers();
  renderPlayerSelect();
  renderTable();
  addPlayerForm.reset();
});

playerSelect.addEventListener("change", (event) => {
  const value = event.target.value;
  renderTierInputs(value);
});

editPlayerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const selectedName = playerSelect.value;
  const player = players.find((p) => p.name === selectedName);
  if (!player) return;

  GAME_MODES.forEach((mode) => {
    const field = editPlayerForm.querySelector(`select[name="${mode}"]`);
    const nextTier = field ? field.value : "Unranked";
    const previousPeak = player.peaks?.[mode] || "Unranked";
    if (!player.peaks) {
      player.peaks = createUnrankedTiers();
    }
    if ((TIER_VALUES[nextTier] || 1) > (TIER_VALUES[previousPeak] || 1)) {
      player.peaks[mode] = nextTier;
    }
    player.tiers[mode] = nextTier;
  });

  savePlayers();
  renderTable();
  alert(`Saved tier updates for ${player.name}.`);
});

removePlayerBtn.addEventListener("click", () => {
  const selectedName = playerSelect.value;
  if (!selectedName) return;

  const shouldDelete = confirm(`Remove ${selectedName} from the rankings?`);
  if (!shouldDelete) return;

  players = players.filter((player) => player.name !== selectedName);
  savePlayers();
  renderPlayerSelect();
  renderTable();
});

async function initApp() {
  if (syncApiUrlInput) {
    syncApiUrlInput.value = remoteApiUrl;
  }
  players = await loadPlayers();
  renderModeChips();
  renderGamemodeCards();
  renderPlayerSelect();
  renderTable();
  setAdmin(false);
  setActiveTab("leaderboardTab");
  requestAnimationFrame(() => updateTabBubble("leaderboardTab"));
}

void initApp();

const supabase = window.supabase.createClient(
  "lafriendstiershttps://xkuqjwlyslwwjhnlkcrs.supabase.co",
  "https://xkuqjwlyslwwjhnlkcrs.supabase.co/rest/v1/"
);

async function loadPlayers() {
  const { data, error } = await supabase
    .from("players")
    .select("*");

  if (error) console.error(error);
  else renderPlayers(data);
}

async function addPlayer(name) {
  await supabase.from("players").insert([
    { name: name }
  ]);
}

async function updatePlayer(id, updates) {
  await supabase
    .from("players")
    .update(updates)
    .eq("id", id);
}

supabase
  .channel("players-changes")
  .on(
    "postgres_changes",
    { event: "*", schema: "public", table: "players" },
    () => loadPlayers()
  )
  .subscribe();



