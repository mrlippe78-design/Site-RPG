const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const app = fs.readFileSync(require.resolve("../app.js"), "utf8");
const section = (from, to) => app.slice(app.indexOf(from), app.indexOf(to));
const notices = {
  text: {},
  button: { setAttribute() {} },
  querySelector(s) { return s.includes("button") || s.includes("apply-update") ? this.button : this.text; },
};
let scheduled;
let reloads = 0;
let character = {};
const context = vm.createContext({
  state: { role: "player" }, $: () => notices,
  persistDirtyForms() {}, saveUpdateDrafts() {},
  window: { clearTimeout() {}, setTimeout(fn) { scheduled = fn; }, location: { reload() { reloads++; } } },
  getAffinity(id) { return id ? { id } : null; },
  currentCharacter() { return character; },
});
vm.runInContext(section("const STARTER_AFFINITIES", "const PLAYER_NAVIGATION") +
  section("function handleEmergencyUpdate", "async function registerMillenniumServiceWorker") +
  section("function validateRegistrationStep", "function captureCharacterStep"), context);
const validate = (s) => vm.runInContext(s, context);
assert.ok(validate('validateRegistrationStep(3,{classId:"guerreiro",affinityId:""})'));
assert.ok(validate('validateRegistrationStep(3,{classId:"guerreiro",affinityId:"solar"})'));
assert.equal(validate('validateRegistrationStep(3,{classId:"guerreiro",affinityId:"agua"})'), "");
character = { affinityId: "solar" };
assert.equal(validate('validateRegistrationStep(3,{classId:"guerreiro",affinityId:""})'), "");
validate('handleEmergencyUpdate({panicVersion:"once",emergencyAction:"reload"})');
assert.equal(context.state.lastPanicVersion, "once");
scheduled();
assert.equal(reloads, 0);
assert.match(notices.text.textContent, /Atualize a p.gina/);
assert.doesNotMatch(section("const PLAYER_NAVIGATION", "const ADMIN_NAVIGATION"), /id: "roulette"/);
assert.match(app, /includes\(state\.monsterModeTab\) \? state\.monsterModeTab : "tower"/);
assert.match(app, /preview"\) === "offline"\) return;/);
console.log("10 functional checks passed");
