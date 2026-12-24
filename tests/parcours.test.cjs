// Les cinq parcours qui amènent les demandes : ils doivent toujours marcher.
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { BASE, visiteur, fermerNavigateur } = require("./outils/navigateur.cjs");

after(fermerNavigateur);
const FENETRE_AGE = "[data-age-gate]";

async function saisirNaissance(page, annee) {
    await page.getByRole("textbox", { name: "Jour" }).fill("01");
    await page.getByRole("textbox", { name: "Mois" }).fill("02");
    await page.getByRole("textbox", { name: "Année" }).fill(String(annee));
    await page.getByRole("button", { name: /entrer/i }).click();
}

test("âge : un majeur entre, son choix est retenu, seule sa tranche d'âge part", async () => {
    const v = await visiteur({ age: false });
    await v.page.goto("/");
    await v.page.locator(FENETRE_AGE).waitFor();
    await saisirNaissance(v.page, 1980);
    await v.page.locator(FENETRE_AGE).waitFor({ state: "detached" });
    assert.equal(v.tranches.length, 1);
    assert.deepEqual(Object.keys(v.tranches[0]), ["tranche"]);
    await v.page.reload();
    await v.page.waitForTimeout(500);
    assert.equal(await v.page.locator(FENETRE_AGE).isVisible(), false);
    await v.fermer();
});

test("âge : un mineur reste dehors", async () => {
    const v = await visiteur({ age: false });
    await v.page.goto("/");
    await saisirNaissance(v.page, new Date().getFullYear() - 10);
    await v.page.locator(`${FENETRE_AGE} [role=alert]`).first().waitFor();
    assert.equal(await v.page.locator(FENETRE_AGE).isVisible(), true);
    assert.equal(v.tranches.length, 0);
    await v.fermer();
});

test("menu et langue : du menu à une page, puis en anglais, et le choix est retenu", async () => {
    const v = await visiteur();
    await v.page.goto("/");
    await v.page.getByRole("button", { name: "Ouvrir le menu" }).click();
    await v.page.getByRole("button", { name: "Afficher les pages de Le Lieu" }).click();
    await v.page.locator("a[href='/le-lieu/histoire']:visible").first().click();
    await v.page.waitForURL("**/le-lieu/histoire");
    await v.page.locator("a[hreflang=en]:visible").first().click();
    await v.page.waitForURL("**/en/le-lieu/histoire");
    assert.equal(await v.page.locator("html").getAttribute("lang"), "en");
    await v.page.goto("/contact");
    assert.equal(new URL(v.page.url()).pathname, "/en/contact");
    await v.fermer();
});

test("langue : un téléphone anglais arrive sur la version anglaise", async () => {
    const v = await visiteur({ langue: "en-GB" });
    await v.page.goto("/les-vins");
    assert.equal(new URL(v.page.url()).pathname, "/en/les-vins");
    await v.fermer();
});

test("vin : le bouton d'une fiche mène au formulaire pré-rempli", async () => {
    const v = await visiteur();
    await v.page.goto("/les-vins/cuvees");
    await v.page.locator("a[href='/les-vins/cuvees/brouilly']:visible").first().click();
    await v.page.waitForURL("**/les-vins/cuvees/brouilly");
    await v.page.locator("a[href*='/contact?sujet=']:visible").first().click();
    await v.page.waitForURL("**/contact?**");
    await v.page.locator("#formulaire").waitFor();
    assert.equal(await v.page.locator("#f-sujet").inputValue(), "Commande & Expédition");
    assert.match(await v.page.locator("#f-message").inputValue(), /bouteilles de Brouilly 2024/);
    await v.fermer();
});

test("formulaire : la demande part complète et la confirmation s'affiche", async () => {
    const v = await visiteur();
    await v.page.goto("/contact?sujet=D%C3%A9guster%20au%20domaine#formulaire");
    assert.equal(await v.page.locator("#f-sujet").inputValue(), "Déguster au domaine");
    await v.page.locator("#f-nom").fill("Client Test");
    await v.page.locator("#f-email").fill("client@example.org");
    await v.page.locator("#f-personnes").fill("4");
    await v.page.locator("#f-message").fill("Bonjour, ceci est un essai.");
    await v.page.getByRole("button", { name: "Envoyer ma demande" }).click();
    await v.page.getByText("Merci, votre message est bien envoyé.").waitFor();
    assert.equal(v.envois.length, 1);
    const e = v.envois[0];
    assert.equal(e.access_key, "cle-de-test");
    assert.deepEqual([e.Nom, e.Email, e.replyto, e.Sujet, e.Personnes, e.Message],
        ["Client Test", "client@example.org", "client@example.org", "Déguster au domaine", "4", "Bonjour, ceci est un essai."]);
    await v.fermer();
});

test("formulaire : si l'envoi échoue, un message le dit et le texte est gardé", async () => {
    const v = await visiteur({ envoi: "refus" });
    await v.page.goto("/contact");
    await v.page.locator("#f-nom").fill("Client Test");
    await v.page.locator("#f-email").fill("client@example.org");
    await v.page.locator("#f-message").fill("Texte à garder");
    await v.page.getByRole("button", { name: "Envoyer le message" }).click();
    await v.page.getByText("L'envoi n'a pas fonctionné.").waitFor();
    assert.equal(await v.page.locator("#f-message").inputValue(), "Texte à garder");
    await v.fermer();
});

test("anciennes adresses : elles mènent toujours à la bonne page", async () => {
    const attendu = {
        "/panier": "/les-vins/cuvees", "/rose": "/les-vins/cuvees", "/a-table": "/les-vins", "/en/a-table": "/en/les-vins",
        "/histoire": "/le-lieu/histoire", "/brouilly": "/les-vins/cuvees/brouilly", "/brouilly-2024": "/les-vins/cuvees/brouilly",
        "/evenements": "/rencontrons-garanches/evenements", "/domaine": "/le-lieu", "/vins": "/les-vins/cuvees",
        "/boutique": "/acheter", "/blog/": "/carnets", "/fr/contact": "/contact",
    };
    for (const [ancienne, nouvelle] of Object.entries(attendu)) {
        const r = await fetch(BASE + ancienne, { headers: { "accept-language": "fr" } });
        assert.equal(r.status, 200, ancienne);
        assert.equal(new URL(r.url).pathname, nouvelle, ancienne);
    }
});
