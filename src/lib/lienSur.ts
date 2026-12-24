// Lien saisi dans le studio : seulement une adresse web, un email, un téléphone, une page du site ou une ancre.
// Tout le reste (« javascript:… ») est refusé : le texte s'affiche alors sans lien.
export function lienSur(href: unknown): string | undefined {
    if (typeof href !== "string") return undefined;
    const adresse = href.trim();
    return /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(adresse) ? adresse : undefined;
}
