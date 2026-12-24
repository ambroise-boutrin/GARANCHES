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

test("formulaire : sans réponse après 20 secondes, le visiteur est prévenu et garde son texte", async () => {
    const v = await visiteur({ envoi: "muet" });
    await v.page.clock.install();
    await v.page.goto("/contact");
    await v.page.locator("#f-nom").fill("Client Test");
    await v.page.locator("#f-email").fill("client@example.org");
    await v.page.locator("#f-message").fill("Texte à garder");
    await v.page.getByRole("button", { name: "Envoyer le message" }).click();
    await v.page.getByText("Envoi en cours…").waitFor();
    await v.page.clock.fastForward(15000);
    assert.equal(await v.page.getByText("Envoi en cours…").isVisible(), true);
    await v.page.clock.fastForward(6000);
    await v.page.getByText("L'envoi n'a pas fonctionné.").waitFor({ timeout: 5000 });
    assert.equal(await v.page.locator("#f-message").inputValue(), "Texte à garder");
    await v.fermer();
});
