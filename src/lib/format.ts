// Fuseau de la rédaction : serveur et navigateur affichent la même heure.
const dateTime = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Dakar" });

const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Africa/Dakar" });

export const formatDate = (value: Date) => date.format(value);

export const formatDateTime = (date: Date | null) => (date ? dateTime.format(date) : "—");
