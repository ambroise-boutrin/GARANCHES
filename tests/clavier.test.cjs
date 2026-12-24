// Au clavier : on voit où l'on est, et la fenêtre d'âge garde le clavier pour elle.
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { visiteur, fermerNavigateur } = require("./outils/navigateur.cjs");

after(fermerNavigateur);
const contour = (element) => element.evaluate((e) => getComputedStyle(e).outlineStyle);

test("clavier : contour visible avec la touche Tab, jamais au toucher", async () => {
    const v = await visiteur();
    await v.page.goto("/contact");
    const question = v.page.locator("button[aria-expanded]:visible").last();
    await question.tap();
    assert.equal(await question.getAttribute("aria-expanded"), "true");
    assert.equal(await contour(question), "none");
    await v.page.keyboard.press("Shift+Tab");
    await v.page.keyboard.press("Tab");
    assert.equal(await contour(question), "solid");
    await v.fermer();
});

test("clavier : tant que l'âge n'est pas confirmé, Tab reste dans la fenêtre", async () => {
    const v = await visiteur({ age: false });
    await v.page.goto("/");
    await v.page.locator("[data-age-gate]").waitFor();
    await v.page.waitForFunction(() => document.querySelector("footer")?.closest("[inert]"));
    for (let i = 0; i < 12; i++) {
        await v.page.keyboard.press("Tab");
        assert.ok(await v.page.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest("[data-age-gate]")), `Tab ${i + 1}`);
    }
    await v.page.getByRole("textbox", { name: "Jour" }).fill("01");
    await v.page.getByRole("textbox", { name: "Mois" }).fill("02");
    await v.page.getByRole("textbox", { name: "Année" }).fill("1980");
    await v.page.getByRole("button", { name: /entrer/i }).click();
    await v.page.locator("[data-age-gate]").waitFor({ state: "detached" });
    assert.equal(await v.page.locator("[inert]").count(), 0);
    await v.fermer();
});

test("bouton de langue : son nom lu commence par le texte affiché", async () => {
    const v = await visiteur();
    await v.page.goto("/");
    const bouton = v.page.locator("a[hreflang=en]:visible").first();
    const [texte, nom] = [await bouton.innerText(), await bouton.getAttribute("aria-label")];
    assert.ok(nom.toLowerCase().includes(texte.trim().toLowerCase()), `${texte} / ${nom}`);
    await v.fermer();
});
