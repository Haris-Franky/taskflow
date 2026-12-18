export const initials = (first: string, last: string) =>
    `${first[0] ?? ''}${last[0] ?? ''}`.toUpperCase();
  
  // Les dates d'estimation sont stockées à minuit UTC : on les affiche en UTC,
  // sinon un fuseau à l'est de l'UTC décale la date d'un jour.
  export const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('fr-FR', { timeZone: 'UTC' });