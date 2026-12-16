// Datos y reglas del juego. Cambiar estos objetos permite crear criaturas nuevas.
const creatures = [
  { id: "brasa", name: "Brasa", type: "FUEGO", emoji: "🦊", title: "Zorro de ceniza", maxHp: 96, attack: 18, defense: 8, skill: "Llama creciente", skillPower: 31, color: "fire", note: "Rápida y decidida" },
  { id: "musgo", name: "Musgo", type: "NATURALEZA", emoji: "🐸", title: "Guardián del claro", maxHp: 112, attack: 15, defense: 11, skill: "Raíces vivas", skillPower: 26, color: "nature", note: "Resistente y sereno" },
  { id: "nube", name: "Nube", type: "AGUA", emoji: "🦦", title: "Nutria de marea", maxHp: 102, attack: 16, defense: 9, skill: "Marea lunar", skillPower: 29, color: "water", note: "Versátil y astuta" }
];
const rivals = [
  { name: "Píxel", epithet: "Aprendiz de la bruma", type: "FUEGO", emoji: "🦎", hp: 82, attack: 13, defense: 6, skill: "Chispa salvaje", skillPower: 21 },
  { name: "Luma", epithet: "Vigía del bosque", type: "NATURALEZA", emoji: "🦉", hp: 94, attack: 12, defense: 8, skill: "Látigo de hiedra", skillPower: 20 },
  { name: "Rizo", epithet: "Nadador del alba", type: "AGUA", emoji: "🐢", hp: 88, attack: 13, defense: 7, skill: "Burbuja astral", skillPower: 22 },
  { name: "Ónix", epithet: "Guardián del eclipse", type: "FUEGO", emoji: "🐉", hp: 103, attack: 14, defense: 9, skill: "Cometa oscuro", skillPower: 23 }
];
const typeBeats = { FUEGO: "NATURALEZA", NATURALEZA: "AGUA", AGUA: "FUEGO" };
const icons = { FUEGO: "🔥", NATURALEZA: "🌿", AGUA: "💧" };
const saved = loadProgress();
const state = { selected: null, player: null, enemy: null, energy: 0, potions: 2, round: 0, wins: saved.wins, xp: saved.xp, busy: false, ended: false, sound: false, audio: null };
const $ = id => document.getElementById(id);

function loadProgress() {
  try { return JSON.parse(localStorage.getItem("bestiario-umbral-save")) || { wins: 0, xp: 0 }; }
  catch { return { wins: 0, xp: 0 }; }
}
function saveProgress() { localStorage.setItem("bestiario-umbral-save", JSON.stringify({ wins: state.wins, xp: state.xp })); }
function trainerLevel() { return Math.floor(state.xp / 100) + 1; }
function renderProgress() {
  $("wins-count").textContent = state.wins;
  $("xp-count").innerHTML = `${state.xp} <em>XP</em>`;
  $("trainer-level").textContent = `Nv. ${trainerLevel()}`;
}
function renderRoster() {
  const roster = $("creature-list");
  roster.innerHTML = "";
  creatures.forEach(creature => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `creature-card${state.selected?.id === creature.id ? " selected" : ""}`;
    button.setAttribute("aria-pressed", String(state.selected?.id === creature.id));
    button.innerHTML = `<span class="creature-card-head"><span class="creature-emoji">${creature.emoji}</span><span class="creature-type">${icons[creature.type]} ${creature.type}</span></span><strong>${creature.name}</strong><small>${creature.title}</small><span class="mini-stats"><span>PV <b>${creature.maxHp}</b></span><span>ATQ <b>${creature.attack}</b></span><span>DEF <b>${creature.defense}</b></span></span>`;
    button.addEventListener("click", () => {
      if (state.busy || (state.player && !state.ended)) return;
      state.selected = creature;
      renderRoster();
      $("selection-count").textContent = "1 / 1";
      $("start-button").disabled = false;
      $("start-button").innerHTML = `Luchar con ${creature.name} <span>→</span>`;
      setToast(`${creature.name}, te elijo a ti.`);
    });
    roster.appendChild(button);
  });
}
function freshCreature(base, level = trainerLevel()) {
  const scale = Math.max(0, level - 1);
  return { ...base, level, maxHp: base.maxHp + scale * 6, hp: base.maxHp + scale * 6, attack: base.attack + scale * 2, defense: base.defense + scale };
}
function freshRival() {
  const base = rivals[Math.floor(Math.random() * rivals.length)];
  const level = Math.max(1, trainerLevel() + Math.floor(state.round / 2));
  const scale = level - 1;
  return { ...base, level, maxHp: base.hp + scale * 7, hp: base.hp + scale * 7, attack: base.attack + scale * 2, defense: base.defense + scale };
}
function setToast(message) { $("battle-toast").textContent = message; }
function renderFighter(side, fighter) {
  const isPlayer = side === "player";
  const prefix = isPlayer ? "player" : "enemy";
  $(`${prefix}-name`).textContent = fighter.name;
  $(`${prefix}-type`).textContent = `${icons[fighter.type]} ${fighter.type}`;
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
  $(isPlayer ? "player-side" : "enemy-side").classList.toggle("active-fighter", true);
}
function startBattle() {
  if (!state.selected || state.busy) return;
  state.player = freshCreature(state.selected);
  state.enemy = freshRival();
  state.energy = 0;
  state.potions = 2;
  state.ended = false;
  state.round++;
  $("round-label").textContent = `DUELO ${String(state.round).padStart(2, "0")}`;
  $("player-art").classList.remove("hidden");
  $("enemy-art").classList.remove("hidden");
  renderFighter("player", state.player);
  renderFighter("enemy", state.enemy);
  $("battle-actions").hidden = false;
  $("start-button").hidden = true;
  $("next-button").hidden = true;
  $("keyboard-hint").textContent = "TECLAS · 1 atacar · 2 habilidad · 3 poción";
  $("battle-log").innerHTML = "";
  appendLog(`¡${state.enemy.name} aparece en la arena!`);
  appendLog(`${state.player.name} acepta el desafío.`);
  updateActions();
  setToast(`¡Duelo ${state.round}! ${state.enemy.name} te desafía.`);
}
function updateActions() {
  $("skill-name").textContent = state.player?.skill || "Habilidad";
  $("skill-hint").textContent = `Consume 2 energía · ${state.energy}/2`;
  $("skill-button").disabled = !state.player || state.busy || state.ended || state.energy < 2;
  $("attack-button").disabled = !state.player || state.busy || state.ended;
  $("heal-button").disabled = !state.player || state.busy || state.ended || state.potions <= 0 || state.player.hp >= state.player.maxHp;
  $("potions-left").textContent = `${state.potions} disponible${state.potions === 1 ? "" : "s"}`;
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
function damageAmount(attacker, defender, power, skill = false) {
  const strong = typeBeats[attacker.type] === defender.type;
  const weak = typeBeats[defender.type] === attacker.type;
  const effectiveness = strong ? 1.5 : weak ? 0.75 : 1;
  const base = Math.max(5, power - defender.defense * 0.45 + Math.floor(Math.random() * 5));
  return { damage: Math.round(base * effectiveness), strong, weak, skill };
}
function strike(attacker, defender, side, skill = false) {
  const power = skill ? attacker.skillPower : attacker.attack;
  const result = damageAmount(attacker, defender, power, skill);
  defender.hp = Math.max(0, defender.hp - result.damage);
  renderFighter(side === "player" ? "enemy" : "player", defender);
  const targetArt = $(side === "player" ? "enemy-art" : "player-art");
  targetArt.classList.remove("hit-flash", "shake");
  void targetArt.offsetWidth;
  targetArt.classList.add("hit-flash", "shake");
  let extra = result.strong ? " ¡Es muy eficaz!" : result.weak ? " No fue muy eficaz…" : "";
  const move = skill ? attacker.skill : "ataque básico";
  appendLog(`${attacker.name} usa ${move}: ${result.damage} de daño.${extra}`, result.strong ? "good" : "damage");
  soundEffect(result.strong ? 660 : 380);
  if (result.strong) setToast("¡Golpe súper eficaz!");
  else if (result.weak) setToast("Ese tipo de ataque no es muy eficaz…");
  else setToast(`${attacker.name} inflige ${result.damage} de daño.`);
}
function playerAttack(skill = false) {
  if (!state.player || state.busy || state.ended) return;
  if (skill && state.energy < 2) return;
  state.busy = true;
  if (skill) state.energy -= 2;
  else state.energy = Math.min(2, state.energy + 1);
  strike(state.player, state.enemy, "player", skill);
  updateActions();
  if (state.enemy.hp <= 0) { finishBattle(true); return; }
  window.setTimeout(enemyTurn, 720);
}
function usePotion() {
  if (!state.player || state.busy || state.ended || !state.potions || state.player.hp >= state.player.maxHp) return;
  state.busy = true;
  state.potions--;
  const heal = Math.min(30, state.player.maxHp - state.player.hp);
  state.player.hp += heal;
  renderFighter("player", state.player);
  appendLog(`${state.player.name} recupera ${heal} puntos con una poción.`, "good");
  setToast(`${state.player.name} recuperó ${heal} PV.`);
  updateActions();
  window.setTimeout(enemyTurn, 700);
}
function enemyTurn() {
  if (!state.enemy || state.ended) { state.busy = false; return; }
  const enemyCanUseSkill = state.enemy.skillPower && Math.random() < 0.33;
  strike(state.enemy, state.player, "enemy", enemyCanUseSkill);
  if (state.player.hp <= 0) { finishBattle(false); return; }
  state.busy = false;
  updateActions();
}
function finishBattle(won) {
  state.ended = true;
  state.busy = false;
  updateActions();
  $("battle-actions").hidden = true;
  $("next-button").hidden = !won;
  $("start-button").hidden = won;
  if (won) {
    const reward = 30 + state.enemy.level * 10;
    state.wins++;
    state.xp += reward;
    saveProgress();
    renderProgress();
    appendLog(`¡Victoria! Recibes ${reward} XP.`, "good");
    setToast(`¡Victoria! +${reward} XP`);
    $("next-button").focus({ preventScroll: true });
  } else {
    appendLog("Tu criatura cayó en combate. ¡A entrenar y volver!", "damage");
    setToast("Derrota. La arena te espera de nuevo.");
    $("start-button").hidden = false;
    $("start-button").disabled = false;
    $("start-button").innerHTML = "Volver a intentarlo <span>↻</span>";
  }
  $("keyboard-hint").textContent = won ? "VICTORIA · Tu progreso queda guardado en este navegador." : "TIP · Cambiar de tipo puede darte ventaja en el próximo duelo.";
}
function nextBattle() {
  if (state.busy) return;
  state.selected = state.selected || creatures[0];
  startBattle();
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
    oscillator.connect(gain); gain.connect(state.audio.destination);
    oscillator.start(); oscillator.stop(state.audio.currentTime + 0.14);
  } catch { /* El juego sigue funcionando si el navegador bloquea el audio. */ }
}

$("start-button").addEventListener("click", () => state.player && state.ended ? startBattle() : startBattle());
$("next-button").addEventListener("click", nextBattle);
$("attack-button").addEventListener("click", () => playerAttack(false));
$("skill-button").addEventListener("click", () => playerAttack(true));
$("heal-button").addEventListener("click", usePotion);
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
});
renderProgress();
renderRoster();

