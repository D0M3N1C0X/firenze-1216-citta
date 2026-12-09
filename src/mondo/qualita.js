/** Resolve the initial renderer profile without overriding an explicit user choice. */
export function qualitaIniziale(preferenza, mobile) {
  if (preferenza === "alta" || preferenza === "media") return preferenza;
  return mobile ? "media" : "alta";
}
