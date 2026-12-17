// Noms de paquets npm, traduits en adresses par la table d’import de index.html.
import { marked } from "marked";
import DOMPurify from "dompurify";

export function tourConversation(question) {
  const tour = document.querySelector("#tour").content.cloneNode(true).firstElementChild;
  tour.querySelector(".question").textContent = question;
  return tour;
}

function nomFiche(valeur) {
  if (valeur && typeof valeur === "object" && !Array.isArray(valeur) && valeur.nom) {
    return String(valeur.nom);
  }
  return null;
}

export function ajouterAppel(tour, appel) {
  const liste = tour.querySelector(".appels");
  if (!liste) return;

  const ligne = document.createElement("li");
  ligne.className = "appel";
  ligne.dataset.id = appel.id;

  const titre = document.createElement("span");
  titre.className = "appel-outil";
  const nom = nomFiche(appel.arguments);
  titre.textContent = `Outil ${appel.outil}` + (nom ? ` · ${nom}` : "");

  const etat = document.createElement("span");
  etat.className = "appel-etat";
  etat.setAttribute("role", "status");
  etat.textContent = "En cours";

  const detail = document.createElement("details");
  const resume = document.createElement("summary");
  resume.textContent = "Détail";
  const argumentsPre = document.createElement("pre");
  // Texte brut quand les arguments ne sont pas du JSON valide (événement « invalide »).
  argumentsPre.textContent = typeof appel.arguments === "string"
    ? appel.arguments
    : JSON.stringify(appel.arguments, null, 2);
  detail.append(resume, argumentsPre);

  ligne.append(titre, " ", etat, detail);
  liste.append(ligne);
}

export function mettreAJourAppel(tour, evenement) {
  const ligne = [...tour.querySelectorAll(".appel")].find((element) => element.dataset.id === evenement.id);
  if (!ligne) return;

  // Le motif renvoyé au modèle commence souvent par « Refusé : » : ne pas le répéter.
  const motif = evenement.resultat.replace(/^Refusé\s*:\s*/, "");
  ligne.querySelector(".appel-etat").textContent = evenement.statut === "execute"
    ? "Exécuté"
    : `Refusé : ${motif}`;

  const resultat = document.createElement("pre");
  resultat.textContent = evenement.resultat;
  ligne.querySelector("details").append(resultat);
}

export function afficherReponse(tour, reponse) {
  // marked convertit le Markdown en HTML, DOMPurify retire ce qui pourrait exécuter du code.
  // Sans <img>, une réponse ne peut pas faire charger une adresse externe sans clic.
  const html = DOMPurify.sanitize(marked.parse(reponse), { FORBID_TAGS: ["img"] });
  tour.querySelector(".reponse").innerHTML = html;
  tour.querySelector(".message-assistant").removeAttribute("aria-busy");
}

export function afficherErreur(tour, message) {
  const erreur = document.createElement("p");
  erreur.className = "erreur";
  erreur.textContent = message;
  tour.querySelector(".reponse").append(erreur);
  tour.querySelector(".message-assistant").removeAttribute("aria-busy");
}
