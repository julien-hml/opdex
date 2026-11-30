// A name as Cardmarket writes it in its page addresses: accents and every
// Character but letters, digits, spaces and hyphens dropped, spaces as hyphens
// ("Monkey.D.Luffy (OP16-095)" -> "MonkeyDLuffy-OP16-095",
// "The Azure Sea's Seven (Asia Region Legal)" ->
// "The-Azure-Seas-Seven-Asia-Region-Legal").
export const cardmarketSlug = (name: string) =>
  name
    .normalize("NFD")
    .replaceAll(/[\u0300-\u036F]/gu, "")
    .replaceAll(/[^A-Za-z0-9 -]/gu, "")
    .trim()
    .replaceAll(/\s+/gu, "-")
    .replaceAll(/-+/gu, "-")
