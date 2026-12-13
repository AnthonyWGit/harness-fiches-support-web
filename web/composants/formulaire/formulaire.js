export function remplirFiches(select, fiches) {
  const selection = select.value;
  select.replaceChildren(
    new Option("Joindre une fiche", ""),
    ...fiches.map((nom) => new Option(nom, nom)),
  );
  select.value = fiches.includes(selection) ? selection : "";
}

export function envoyerAvecEntree(formulaire, zoneSaisie) {
  zoneSaisie.addEventListener("keydown", (evenement) => {
    // isComposing : la touche valide un caractère en cours de saisie (accents, IME), pas le message.
    if (evenement.key !== "Enter" || evenement.shiftKey || evenement.isComposing) return;
    evenement.preventDefault();
    formulaire.requestSubmit();
  });
}
