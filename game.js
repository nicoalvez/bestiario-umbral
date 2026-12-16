// Bestiario de aliados y reglas: aquí puedes inventar espíritus y ajustar sus números.
const creatures = [
  { id: "brasa", name: "Brasa", type: "FUEGO", emoji: "🦊", title: "Zorro de ceniza", maxHp: 96, attack: 18, defense: 8, skill: "Llama creciente", skillPower: 31, note: "Rápida y decidida" },
  { id: "musgo", name: "Musgo", type: "NATURALEZA", emoji: "🐸", title: "Guardián del claro", maxHp: 112, attack: 15, defense: 11, skill: "Raíces vivas", skillPower: 26, note: "Resistente y sereno" },
  { id: "nube", name: "Nube", type: "AGUA", emoji: "🦦", title: "Nutria de marea", maxHp: 102, attack: 16, defense: 9, skill: "Marea lunar", skillPower: 29, note: "Versátil y astuta" }
];

const bossBase = { name: "Nácar", epithet: "Guardián de la grieta", type: "NATURALEZA", emoji: "🦌", hp: 128, attack: 16, defense: 10, skill: "Lanza de espinas", skillPower: 25 };
const typeBeats = { FUEGO: "NATURALEZA", NATURALEZA: "AGUA", AGUA: "FUEGO" };
const typeIcons = { FUEGO: "🔥", NATURALEZA: "🌿", AGUA: "💧" };
const SAVE_KEY = "bestiario-umbral-rpg-save";
const $ = id => document.getElementById(id);

function blankCampaign() {
  return { started: false, forest: false, shrine: false, complete: false, selectedId: null, forestChoice: null, shrineChoice: null, ecoBlessing: false, startingEnergy: 0, bonusPotion: false, weaknessInsight: false };
}

function loadProgress() {
  const defaults = { wins: 0, xp: 0, campaign: blankCampaign() };
  try {
    // Lee también el guardado del prototipo anterior para no perder sus victorias.
    const old = JSON.parse(localStorage.getItem(SAVE_KEY) || "null") || JSON.parse(localStorage.getItem("bestiario-umbral-save") || "null");
    if (!old) return defaults;
    return {
      wins: Math.max(0, Number(old.wins) || 0),
      xp: Math.max(0, Number(old.xp) || 0),
      campaign: { ...blankCampaign(), ...(old.campaign || {}) }
    };
  } catch {
    return defaults;
  }
}

const saved = loadProgress();
const initialCampaign = saved.campaign;
const state = {
  wins: saved.wins,
  xp: saved.xp,
  campaign: initialCampaign,
  selected: creatures.find(creature => creature.id === initialCampaign.selectedId) || null,
  player: null,
  enemy: null,
  energy: 0,
  potions: 2,
  guarding: false,
  enemyIntent: "attack",
  pendingChoice: null,
  puzzleSequence: [],
  phase: initialCampaign.complete ? "victory" : initialCampaign.started ? "explore" : "camp",
  busy: false,
  sound: false,
  audio: null
};

function trainerLevel() { return Math.floor(state.xp / 100) + 1; }

function saveProgress() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ wins: state.wins, xp: state.xp, campaign: state.campaign }));
  } catch { /* La aventura sigue si el navegador bloquea el almacenamiento local. */ }
}

function renderProgress() {
  $("wins-count").textContent = state.wins;
  $("xp-count").innerHTML = `${state.xp} <em>XP</em>`;
  $("trainer-level").textContent = `Nv. ${trainerLevel()}`;
}

function renderRoster() {
  const roster = $("creature-list");
  roster.innerHTML = "";
  const canChoose = ["camp", "defeat", "victory"].includes(state.phase);
  creatures.forEach(creature => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `creature-card${state.selected?.id === creature.id ? " selected" : ""}`;
    button.setAttribute("aria-pressed", String(state.selected?.id === creature.id));
    button.disabled = !canChoose;
    button.innerHTML = `<span class="creature-card-head"><span class="creature-emoji">${creature.emoji}</span><span class="creature-type">${typeIcons[creature.type]} ${creature.type}</span></span><strong>${creature.name}</strong><small>${creature.title}</small><span class="mini-stats"><span>PV <b>${creature.maxHp}</b></span><span>ATQ <b>${creature.attack}</b></span><span>DEF <b>${creature.defense}</b></span></span>`;
    button.addEventListener("click", () => {
      if (!canChoose) return;
      state.selected = creature;
      state.campaign.selectedId = creature.id;
      saveProgress();
      renderRoster();
      $("selection-count").textContent = "1 / 1";
      $("player-name").textContent = creature.name;
      $("player-type").textContent = `${typeIcons[creature.type]} ${creature.type}`;
      $("player-art").textContent = creature.emoji;
      $("player-art").dataset.type = creature.type;
      setToast(`${creature.name} se une a tu viaje.`);
      renderJourney();
    });
    roster.appendChild(button);
  });
  $("selection-count").textContent = state.selected ? "1 / 1" : "0 / 1";
}

function setToast(message) { $("battle-toast").textContent = message; }

function renderChoicePanel() {
  if (state.pendingChoice === "shrine-puzzle") {
    $("choice-place").textContent = "SANTUARIO DE LA MAREA";
    $("choice-title").textContent = "Resuelve el sello de los tres elementos";
    $("choice-text").textContent = "La inscripción dice: el agua nutre la hoja; la hoja despierta la llama; la ceniza vuelve al agua. Toca los símbolos en ese orden.";
    $("choice-progress").hidden = false;
    const marks = { AGUA: "💧", NATURALEZA: "🌿", FUEGO: "🔥" };
    const sequence = state.puzzleSequence.map(type => marks[type]).join("  ");
    $("choice-progress").textContent = sequence ? `SELLO: ${sequence}  ·  ${state.puzzleSequence.length} / 3` : "SELLO: —  ·  0 / 3";
    const options = $("choice-options");
    options.classList.add("glyph-grid");
    options.innerHTML = "";
    [["AGUA", "Agua"], ["NATURALEZA", "Hoja"], ["FUEGO", "Llama"]].forEach(([type, name]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "choice-option glyph-option";
      button.setAttribute("aria-label", name);
      const icon = document.createElement("span");
      icon.className = "glyph-mark";
      icon.textContent = marks[type];
      const label = document.createElement("strong");
      label.textContent = name;
      button.append(icon, label);
      button.addEventListener("click", () => tapGlyph(type));
      options.appendChild(button);
    });
    return;
  }

  $("choice-progress").hidden = true;
  $("choice-options").classList.remove("glyph-grid");
  const choices = {
    forest: {
      place: "SENDERO DE LOS SUSURROS",
      title: "Una voz tiembla entre las raíces",
      text: "Un eco antiguo está atrapado bajo una raíz de ceniza. Su luz podría protegerte o darte fuerzas para el combate.",
      options: [
        { id: "release", title: "Liberar al eco", detail: "El eco te bendice: el primer golpe del guardián hará mucho menos daño." },
        { id: "absorb", title: "Absorber su luz", detail: "Guardas su energía: comenzarás el combate con 1 punto para tu habilidad." }
      ]
    },
    shrine: {
      place: "SANTUARIO DE LA MAREA",
      title: "Nara te ofrece dos caminos",
      text: "El sello está cubierto de símbolos. Nara puede prepararte una poción o ayudarte a estudiar el patrón del guardián.",
      options: [
        { id: "potion", title: "Aceptar la poción", detail: "Llevarás una poción extra a las Ruinas del Umbral." },
        { id: "insight", title: "Estudiar los símbolos", detail: "Descubres la debilidad de Nácar: tus golpes súper eficaces serán más fuertes." }
      ]
    }
  }[state.pendingChoice];
  if (!choices) return;
  $("choice-place").textContent = choices.place;
  $("choice-title").textContent = choices.title;
  $("choice-text").textContent = choices.text;
  const options = $("choice-options");
  options.innerHTML = "";
  choices.options.forEach(choice => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice-option";
    const title = document.createElement("strong");
    const detail = document.createElement("small");
    title.textContent = choice.title;
    detail.textContent = choice.detail;
    button.append(title, detail);
    button.addEventListener("click", () => chooseStoryPath(choice.id));
    options.appendChild(button);
  });
}

function chooseStoryPath(choiceId) {
  if (state.phase !== "explore" || !state.pendingChoice) return;
  const place = state.pendingChoice;
  if (place === "forest") {
    state.campaign.forest = true;
    state.campaign.forestChoice = choiceId;
    state.campaign.ecoBlessing = choiceId === "release";
    state.campaign.startingEnergy = choiceId === "absorb" ? 1 : 0;
    appendLog(choiceId === "release"
      ? "Liberas al eco del bosque. Su bendición te protegerá del primer golpe."
      : "Absorbes la luz del eco. Empezarás el combate con energía.", "good");
    setToast(choiceId === "release" ? "El eco te concede una bendición protectora." : "La luz del eco carga tu primera habilidad.");
  } else {
    state.campaign.shrine = true;
    state.campaign.shrineChoice = choiceId;
    state.campaign.bonusPotion = choiceId === "potion";
    state.campaign.weaknessInsight = choiceId === "insight";
    appendLog(choiceId === "potion"
      ? "Aceptas la poción de Nara para el combate."
      : "Aprendes el patrón de Nácar: los golpes eficaces harán más daño.", "good");
    setToast(choiceId === "potion" ? "Nara añade una poción a tu bolsa." : "Has descubierto la debilidad de Nácar.");
  }
  state.xp += 15;
  state.pendingChoice = null;
  state.puzzleSequence = [];
  saveProgress();
  renderProgress();
  renderJourney();
}

function tapGlyph(type) {
  if (state.phase !== "explore" || state.pendingChoice !== "shrine-puzzle") return;
  const solution = ["AGUA", "NATURALEZA", "FUEGO"];
  const expected = solution[state.puzzleSequence.length];
  if (type !== expected) {
    state.puzzleSequence = [];
    setToast("El sello vibra y se reinicia. Lee la inscripción e inténtalo otra vez.");
    renderChoicePanel();
    return;
  }
  state.puzzleSequence.push(type);
  if (state.puzzleSequence.length === solution.length) {
    state.pendingChoice = "shrine";
    state.puzzleSequence = [];
    appendLog("Resuelves el sello de los tres elementos. Nara te ofrece una recompensa.", "good");
    setToast("¡El sello de la marea se ha abierto!");
  } else {
    setToast("El símbolo encaja. Continúa la secuencia.");
  }
  renderJourney();
}

function renderJourney() {
  const count = Number(state.campaign.forest) + Number(state.campaign.shrine);
  const exploring = state.phase === "explore";
  const choosing = exploring && Boolean(state.pendingChoice);
  $("story-choices").hidden = !exploring || choosing;
  $("choice-panel").hidden = !choosing;
  if (choosing) renderChoicePanel();
  $("seals-count").textContent = `${count} / 2 sellos`;
  $("forest-button").disabled = !exploring || state.campaign.forest;
  $("shrine-button").disabled = !exploring || state.campaign.shrine;
  $("forest-button").classList.toggle("complete-location", state.campaign.forest);
  $("shrine-button").classList.toggle("complete-location", state.campaign.shrine);
  $("forest-status").textContent = state.campaign.forest
    ? state.campaign.forestChoice === "release" ? "ECO LIBERADO" : "LUZ ABSORBIDA"
    : "POR EXPLORAR";
  $("shrine-status").textContent = state.campaign.shrine
    ? state.campaign.shrineChoice === "potion" ? "POCIÓN LISTA" : "PATRÓN REVELADO"
    : "POR EXPLORAR";
  const ruinsOpen = count === 2 && exploring;
  $("ruins-button").disabled = !ruinsOpen;
  $("ruins-button").classList.toggle("locked-location", !ruinsOpen);
  $("ruins-status").textContent = state.campaign.complete ? "CAPÍTULO CERRADO" : ruinsOpen ? "CAMINO ABIERTO" : "BLOQUEADO";

  const messages = {
    camp: ["La luz del faro se apagó", "Una grieta violeta atraviesa el bosque. Nara, guardiana del faro, te pide recuperar los dos sellos que la mantenían cerrada. Antes de partir, elige el espíritu que viajará a tu lado.", "PRÓLOGO"],
    explore: count === 2
      ? ["El camino a las ruinas se abre", "Los dos sellos vuelven a brillar. Tus decisiones resuenan en ellos. Una presencia responde desde el otro lado del bosque; entra en las ruinas cuando estés listo.", "EXPLORACIÓN"]
      : ["Una grieta despierta en el bosque", "Nara te entrega un mapa gastado. Recupera el sello del sendero y el del santuario; juntos pueden contener la grieta.", "EXPLORACIÓN"],
    battle: ["Nácar protege la grieta", "El guardián no recuerda por qué lucha. Reduce su vitalidad, aprovecha las ventajas de tipo y protégete cuando prepare su golpe.", "COMBATE DE JEFE"],
    defeat: ["La grieta sigue abierta", "Tu aliado necesita un respiro. Puedes cambiar de espíritu y volver a intentar el combate; los sellos que encontraste seguirán contigo.", "REINTENTO"],
    victory: ["La luz regresa al faro", "Nácar baja la guardia. Los sellos se unen y la grieta se cierra por ahora. Nara promete que el bosque volverá a llamarte.", "CAPÍTULO COMPLETADO"]
  };
  const [title, text, badge] = messages[state.phase];
  $("story-title").textContent = title;
  $("story-text").textContent = text;
  $("story-state").textContent = badge;
  $("quest-title").textContent = state.phase === "victory" ? "La grieta está sellada" : "Reúne los sellos del faro";
  $("round-label").textContent = state.phase === "battle" ? "JEFE · RUINAS DEL UMBRAL" : exploring ? "EXPLORACIÓN · BOSQUE DEL FARO" : state.phase === "victory" ? "CAPÍTULO 01 · COMPLETADO" : "PREPARATIVOS";

  const primary = $("start-button");
  primary.hidden = !["camp", "defeat"].includes(state.phase);
  primary.disabled = !state.selected || state.busy;
  primary.innerHTML = state.phase === "defeat"
    ? `Reintentar con ${state.selected?.name || "un aliado"} <span>↻</span>`
    : state.selected ? `Partir con ${state.selected.name} <span>→</span>` : "Elige un espíritu para viajar <span>→</span>";
  $("next-button").hidden = state.phase !== "victory";
  $("battle-actions").hidden = state.phase !== "battle";
  $("keyboard-hint").textContent = state.phase === "battle"
    ? "TURNO · 1 atacar · 2 habilidad · 3 poción · 4 proteger"
    : state.phase === "explore" ? "MISIÓN · Recupera ambos sellos para abrir las ruinas."
      : state.phase === "victory" ? "CAPÍTULO COMPLETADO · Tu aventura se guarda en este navegador."
        : "MISIÓN · Explora dos lugares y recupera los sellos del faro.";
}

function freshCreature(base) {
  const level = trainerLevel();
  const scale = level - 1;
  const maxHp = base.maxHp + scale * 6;
  return { ...base, level, maxHp, hp: maxHp, attack: base.attack + scale * 2, defense: base.defense + scale };
}

function freshBoss() {
  const scale = trainerLevel() - 1;
  const maxHp = bossBase.hp + scale * 8;
  return { ...bossBase, level: trainerLevel(), maxHp, hp: maxHp, attack: bossBase.attack + scale * 2, defense: bossBase.defense + scale };
}

function renderFighter(side, fighter) {
  const prefix = side === "player" ? "player" : "enemy";
  $(`${prefix}-name`).textContent = fighter.name;
  $(`${prefix}-type`).textContent = `${typeIcons[fighter.type]} ${fighter.type}`;
  $(`${prefix}-level`).textContent = `Nv. ${fighter.level}`;
  $(`${prefix}-hp`).textContent = `${Math.max(0, fighter.hp)} / ${fighter.maxHp}`;
  const fill = $(`${prefix}-health-fill`);
  const pct = Math.max(0, fighter.hp / fighter.maxHp * 100);
  fill.style.width = `${pct}%`;
  fill.classList.toggle("low", pct <= 55 && pct > 25);
  fill.classList.toggle("critical", pct <= 25);
  const art = $(`${prefix}-art`);
  art.textContent = fighter.emoji;
  art.dataset.type = fighter.type;
}

function appendLog(message, kind = "") {
  const log = $("battle-log");
  const item = document.createElement("li");
  item.className = `log-entry ${kind}`;
  item.innerHTML = `<span class="log-marker">${kind === "damage" ? "✕" : kind === "good" ? "✦" : "›"}</span><span></span>`;
  item.lastElementChild.textContent = message;
  log.prepend(item);
  while (log.children.length > 8) log.lastElementChild.remove();
  $("log-count").textContent = String(log.children.length).padStart(2, "0");
}

function updateActions() {
  $("skill-name").textContent = state.player?.skill || "Habilidad";
  $("skill-hint").textContent = `Consume 2 energía · ${state.energy}/2`;
  $("skill-button").disabled = state.phase !== "battle" || state.busy || state.energy < 2;
  $("attack-button").disabled = state.phase !== "battle" || state.busy;
  $("heal-button").disabled = state.phase !== "battle" || state.busy || state.potions <= 0 || !state.player || state.player.hp >= state.player.maxHp;
  $("potions-left").textContent = `${state.potions} disponible${state.potions === 1 ? "" : "s"}`;
  $("guard-button").disabled = state.phase !== "battle" || state.busy;
}

function beginAdventure() {
  if (!state.selected || state.phase !== "camp") return;
  state.campaign = { ...blankCampaign(), started: true, selectedId: state.selected.id };
  state.pendingChoice = null;
  state.puzzleSequence = [];
  state.phase = "explore";
  saveProgress();
  renderJourney();
  appendLog(`${state.selected.name} parte contigo hacia el bosque.` , "good");
  setToast("La aventura comienza. Explora los lugares del mapa.");
}

function explorePlace(place) {
  if (state.phase !== "explore") return;
  if (place === "forest" && !state.campaign.forest) {
    state.pendingChoice = "forest";
    renderJourney();
    return;
  } else if (place === "shrine" && !state.campaign.shrine) {
    state.pendingChoice = "shrine-puzzle";
    state.puzzleSequence = [];
    renderJourney();
    return;
  } else if (place === "ruins" && state.campaign.forest && state.campaign.shrine) {
    startBossBattle();
    return;
  }
  saveProgress();
  renderProgress();
  renderJourney();
}

function startBossBattle() {
  if (!state.selected || !state.campaign.forest || !state.campaign.shrine || state.busy) return;
  state.player = freshCreature(state.selected);
  state.enemy = freshBoss();
  state.energy = Number(state.campaign.startingEnergy) || 0;
  state.potions = 2 + Number(Boolean(state.campaign.bonusPotion));
  state.guarding = false;
  state.enemyIntent = "attack";
  state.phase = "battle";
  appendLog("Nácar emerge de la grieta y bloquea el paso.");
  appendLog(`${state.selected.name} se prepara para proteger el faro.`, "good");
  renderFighter("player", state.player);
  renderFighter("enemy", state.enemy);
  $("enemy-intent").textContent = "BUSCA ABERTURA";
  renderJourney();
  updateActions();
  setToast("¡El guardián despierta! Elige tu primer movimiento.");
}

function damageAmount(attacker, defender, power) {
  const strong = typeBeats[attacker.type] === defender.type;
  const weak = typeBeats[defender.type] === attacker.type;
  const multiplier = strong ? 1.5 : weak ? 0.75 : 1;
  const base = Math.max(5, power - defender.defense * 0.45 + Math.floor(Math.random() * 5));
  const insight = attacker === state.player && strong && state.campaign.weaknessInsight;
  return { damage: Math.round(base * multiplier * (insight ? 1.25 : 1)), strong, weak, insight };
}

function strike(attacker, defender, side, skill = false) {
  const power = skill ? attacker.skillPower : attacker.attack;
  const result = damageAmount(attacker, defender, power);
  if (side === "enemy" && state.guarding) {
    result.damage = Math.max(1, Math.floor(result.damage * 0.4));
    state.guarding = false;
    result.guarded = true;
  } else if (side === "enemy" && state.campaign.ecoBlessing) {
    result.damage = Math.max(1, Math.floor(result.damage * 0.25));
    state.campaign.ecoBlessing = false;
    result.blessed = true;
    saveProgress();
  }
  defender.hp = Math.max(0, defender.hp - result.damage);
  renderFighter(side === "player" ? "enemy" : "player", defender);
  const targetArt = $(side === "player" ? "enemy-art" : "player-art");
  targetArt.classList.remove("hit-flash", "shake");
  void targetArt.offsetWidth;
  targetArt.classList.add("hit-flash", "shake");
  const move = skill ? attacker.skill : "ataque básico";
  const note = result.guarded ? " Tu protección amortigua el golpe." : result.blessed ? " El eco desvía parte del golpe." : result.insight ? " Tu conocimiento aumenta el daño." : result.strong ? " ¡Es muy eficaz!" : result.weak ? " No fue muy eficaz…" : "";
  appendLog(`${attacker.name} usa ${move}: ${result.damage} de daño.${note}`, result.guarded || result.blessed || result.strong ? "good" : "damage");
  soundEffect(result.strong ? 660 : 380);
  setToast(result.guarded || result.blessed ? `Defensa: solo recibes ${result.damage} de daño.` : result.insight ? "¡Tu conocimiento potencia el golpe!" : result.strong ? "¡Golpe súper eficaz!" : result.weak ? "Ese tipo de ataque no es muy eficaz…" : `${attacker.name} inflige ${result.damage} de daño.`);
}

function playerAttack(skill = false) {
  if (!state.player || state.phase !== "battle" || state.busy || (skill && state.energy < 2)) return;
  state.busy = true;
  if (skill) state.energy -= 2;
  else state.energy = Math.min(2, state.energy + 1);
  strike(state.player, state.enemy, "player", skill);
  updateActions();
  if (state.enemy.hp <= 0) { finishBattle(true); return; }
  window.setTimeout(enemyTurn, 720);
}

function usePotion() {
  if (!state.player || state.phase !== "battle" || state.busy || !state.potions || state.player.hp >= state.player.maxHp) return;
  state.busy = true;
  state.potions--;
  const heal = Math.min(32, state.player.maxHp - state.player.hp);
  state.player.hp += heal;
  renderFighter("player", state.player);
  appendLog(`${state.selected.name} recupera ${heal} PV con una poción.`, "good");
  setToast(`${state.selected.name} recuperó ${heal} PV.`);
  updateActions();
  window.setTimeout(enemyTurn, 700);
}

function useGuard() {
  if (state.phase !== "battle" || state.busy) return;
  state.busy = true;
  state.guarding = true;
  state.energy = Math.min(2, state.energy + 1);
  appendLog(`${state.selected.name} se protege y carga 1 de energía.`, "good");
  setToast("Preparas la defensa para el próximo golpe.");
  updateActions();
  window.setTimeout(enemyTurn, 650);
}

function enemyTurn() {
  if (state.phase !== "battle" || !state.enemy || !state.player) { state.busy = false; return; }
  const usesSkill = state.enemyIntent === "skill";
  strike(state.enemy, state.player, "enemy", usesSkill);
  if (state.player.hp <= 0) { finishBattle(false); return; }
  state.busy = false;
  state.enemyIntent = Math.random() < 0.42 ? "skill" : "attack";
  $("enemy-intent").textContent = state.enemyIntent === "skill" ? "CARGA HABILIDAD" : "BUSCA ABERTURA";
  if (state.enemyIntent === "skill") {
    appendLog("Nácar reúne espinas. Protegerse puede reducir el próximo golpe.", "damage");
    setToast("Nácar prepara Lanza de espinas. ¡Protégete en el próximo turno!");
  } else {
    setToast("Nácar busca una abertura. Decide tu próximo movimiento.");
  }
  updateActions();
}

function finishBattle(won) {
  state.busy = false;
  state.phase = won ? "victory" : "defeat";
  $("enemy-intent").textContent = won ? "DERROTADO" : "COMBATE CERRADO";
  if (won) {
    state.wins++;
    state.xp += 80;
    state.campaign.complete = true;
    appendLog("¡Nácar se rinde! La grieta queda sellada. +80 XP.", "good");
    setToast("¡Victoria! El faro vuelve a iluminar el bosque.");
  } else {
    appendLog("Tu aliado cayó, pero los sellos siguen a salvo.", "damage");
    setToast("El guardián te vence. Descansa y vuelve a intentarlo.");
  }
  saveProgress();
  renderProgress();
  renderJourney();
  renderRoster();
  updateActions();
}

function restartAdventure() {
  if (state.busy) return;
  state.campaign = blankCampaign();
  state.pendingChoice = null;
  state.puzzleSequence = [];
  state.player = null;
  state.enemy = null;
  state.phase = "camp";
  state.energy = 0;
  state.potions = 2;
  state.guarding = false;
  state.enemyIntent = "attack";
  $("player-name").textContent = state.selected?.name || "Elige un espíritu";
  $("player-type").textContent = state.selected ? `${typeIcons[state.selected.type]} ${state.selected.type}` : "—";
  $("player-art").textContent = state.selected?.emoji || "?";
  $("player-art").dataset.type = state.selected?.type || "AGUA";
  $("player-hp").textContent = "— / —";
  $("enemy-name").textContent = "—";
  $("enemy-type").textContent = "—";
  $("enemy-intent").textContent = "—";
  $("enemy-art").textContent = "?";
  $("enemy-art").dataset.type = "NATURALEZA";
  $("enemy-hp").textContent = "— / —";
  $("player-health-fill").style.width = "100%";
  $("enemy-health-fill").style.width = "100%";
  $("battle-log").innerHTML = "<li class=\"log-entry muted\"><span class=\"log-marker\">✦</span><span>El faro espera a su nueva Vigía.</span></li>";
  $("log-count").textContent = "01";
  saveProgress();
  renderRoster();
  renderJourney();
  setToast("Elige a tu aliado y vuelve a partir.");
}

function soundEffect(frequency) {
  if (!state.sound) return;
  try {
    state.audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = state.audio.createOscillator();
    const gain = state.audio.createGain();
    oscillator.frequency.value = frequency;
    oscillator.type = "sine";
    gain.gain.setValueAtTime(0.07, state.audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, state.audio.currentTime + 0.14);
    oscillator.connect(gain);
    gain.connect(state.audio.destination);
    oscillator.start();
    oscillator.stop(state.audio.currentTime + 0.14);
  } catch { /* El juego funciona aunque el navegador bloquee el audio. */ }
}

$("start-button").addEventListener("click", () => {
  if (state.phase === "camp") beginAdventure();
  else if (state.phase === "defeat") startBossBattle();
});
$("next-button").addEventListener("click", restartAdventure);
$("forest-button").addEventListener("click", () => explorePlace("forest"));
$("shrine-button").addEventListener("click", () => explorePlace("shrine"));
$("ruins-button").addEventListener("click", () => explorePlace("ruins"));
$("choice-back").addEventListener("click", () => { state.pendingChoice = null; state.puzzleSequence = []; renderJourney(); });
$("attack-button").addEventListener("click", () => playerAttack(false));
$("skill-button").addEventListener("click", () => playerAttack(true));
$("heal-button").addEventListener("click", usePotion);
$("guard-button").addEventListener("click", useGuard);
$("sound-toggle").addEventListener("click", event => {
  state.sound = !state.sound;
  event.currentTarget.setAttribute("aria-pressed", String(state.sound));
  event.currentTarget.querySelector("span").textContent = `Sonido: ${state.sound ? "encendido" : "apagado"}`;
  if (state.sound) soundEffect(520);
});
document.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  if (event.key === "1") playerAttack(false);
  if (event.key === "2") playerAttack(true);
  if (event.key === "3") usePotion();
  if (event.key === "4") useGuard();
});

$("player-art").dataset.type = state.selected?.type || "AGUA";
$("enemy-art").dataset.type = "NATURALEZA";
renderProgress();
renderRoster();
renderJourney();
if (state.phase === "explore") setToast("Tu aventura continúa. Elige un lugar para explorar.");
if (state.phase === "victory") setToast("El faro vuelve a iluminar el bosque.");

