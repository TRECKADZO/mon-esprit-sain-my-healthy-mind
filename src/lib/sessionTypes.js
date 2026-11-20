// Types de rendez-vous masqués partout dans l'application (téléphone et messagerie)
export const HIDDEN_SESSION_TYPES = ["phone", "chat"];

export const isSessionTypeVisible = (type) => !HIDDEN_SESSION_TYPES.includes(type);

// Filtre une liste de types ; si plus rien ne reste, on conserve la liste d'origine
export const filterVisibleSessionTypes = (types = []) => {
  const visible = types.filter(isSessionTypeVisible);
  return visible.length > 0 ? visible : types;
};