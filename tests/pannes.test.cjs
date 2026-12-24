// Quand quelque chose tombe en panne, le visiteur ne doit jamais rester bloqué.
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { visiteur, fermerNavigateur } = require("./outils/navigateur.cjs");

after(fermerNavigateur);

test("âge : la fenêtre se ferme même si le navigateur refuse d'enregistrer", async () => {
    const v = await visiteur({ age: false, init: () => {
        Storage.prototype.setItem = Storage.prototype.getItem = () => { throw new Error("stockage bloqué"); };
    } });
    await v.page.goto("/");
    await v.page.getByRole("textbox", { name: "Jour" }).fill("01");
    await v.page.getByRole("textbox", { name: "Mois" }).fill("02");
    await v.page.getByRole("textbox", { name: "Année" }).fill("1980");
    await v.page.getByRole("button", { name: /entrer/i }).click();
    await v.page.locator("[data-age-gate]").waitFor({ state: "detached", timeout: 5000 });
    assert.deepEqual(v.erreurs, []);
    await v.fermer();
});
