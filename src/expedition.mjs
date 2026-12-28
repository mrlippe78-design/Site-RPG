const freeze = Object.freeze;
export const LANES = freeze(["Esquerda", "Centro", "Direita"]);

export const PETS = freeze([
  freeze({ id: "brasa", name: "Fagulha", skillName: "Estouro", description: "Golpe de 8. Para não perder vida, use em uma faixa segura.", hp: 20, attack: 4, accent: "#f38a63" }),
  freeze({ id: "neblina", name: "Bruma", skillName: "Passo de Névoa", description: "Golpe de 4. Desvia da resposta, mesmo numa faixa ameaçada.", hp: 18, attack: 4, accent: "#a2b3ed" }),
  freeze({ id: "musgo", name: "Cascalho", skillName: "Casca Viva", description: "Golpe de 4. Recupera até 4 de vida e reduz o dano recebido em 2.", hp: 24, attack: 3, accent: "#a5cb95" }),
]);

const CUES = freeze([
  freeze({ kind: "Corte central", lanes: freeze([1]), damage: 5 }),
  freeze({ kind: "Investida pela esquerda", lanes: freeze([0]), damage: 6 }),
  freeze({ kind: "Fendas laterais", lanes: freeze([0, 2]), damage: 6 }),
  freeze({ kind: "Corte pela direita", lanes: freeze([2]), damage: 5 }),
  freeze({ kind: "Varredura da esquerda ao centro", lanes: freeze([0, 1]), damage: 7 }),
  freeze({ kind: "Colapso no centro e à direita", lanes: freeze([1, 2]), damage: 7 }),
]);
const MAX_ENERGY = 4;
export const MAX_TURNS = 12;
const petById = (id) => PETS.find((pet) => pet.id === id);
const cueFor = (turn) => CUES[(turn - 1) % CUES.length];

export function startTrial(petId) {
  const pet = petById(petId);
  if (!pet) throw new RangeError("Companheiro desconhecido.");
  return {
    petId: pet.id, turn: 1, lane: 1, hp: pet.hp, maxHp: pet.hp,
    enemyHp: 27, enemyMaxHp: 27, energy: 2, status: "playing", cue: cueFor(1), log: [],
  };
}

export function stepTrial(state, action) {
  const pet = petById(state?.petId);
  if (!pet || state.status !== "playing") return state;
  const type = action?.type;
  if (!["move", "strike", "guard", "skill"].includes(type)) return state;
  if (type === "move" && (!Number.isInteger(action.lane) || action.lane < 0 || action.lane > 2 || Math.abs(state.lane - action.lane) !== 1)) return state;
  if (type === "skill" && state.energy < 2) return state;

  const cue = cueFor(state.turn);
  const lane = type === "move" ? action.lane : state.lane;
  const energy = type === "skill" ? state.energy - 2 : Math.min(MAX_ENERGY, state.energy + 1);
  const skill = type === "skill";
  const dealt = type === "strike" ? pet.attack : skill ? (pet.id === "brasa" ? 8 : 4) : 0;
  const mitigation = type === "guard" ? 5 : skill && pet.id === "musgo" ? 2 : 0;
  const healed = skill && pet.id === "musgo" ? Math.min(4, state.maxHp - state.hp) : 0;
  const enemyHp = Math.max(0, state.enemyHp - dealt);
  const hit = cue.lanes.includes(lane) && !(skill && pet.id === "neblina");
  const taken = enemyHp > 0 && hit ? Math.max(0, cue.damage - mitigation) : 0;
  const hp = Math.max(0, state.hp + healed - taken);
  const status = enemyHp === 0 ? "won" : hp === 0 || state.turn === MAX_TURNS ? "lost" : "playing";
  const actionName = type === "move" ? "Mover para " + LANES[lane].toLowerCase()
    : type === "guard" ? "Defender" : skill ? pet.skillName : "Atacar";
  const text = actionName + ". " + (
    [dealt && dealt + " de dano causado", healed && healed + " de vida recuperada",
      taken && taken + " de dano sofrido"].filter(Boolean).join("; ") || "Sem dano neste turno"
  ) + ".";
  const log = [...state.log, { turn: state.turn, lane, type, dealt, taken, healed, text }];
  const turn = status === "playing" ? state.turn + 1 : state.turn;
  return { ...state, hp, enemyHp, energy, lane, turn, status, cue: status === "playing" ? cueFor(turn) : null, log };
}
