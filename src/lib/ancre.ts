// Partie de l'adresse après « # ». Une fin d'adresse illisible (« #100% ») est ignorée au lieu de casser la page.
export function lireAncre(): string {
    try {
        return decodeURIComponent(window.location.hash.slice(1));
    } catch {
        return "";
    }
}
