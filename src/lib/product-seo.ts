// Keep catalogue keys stable for seed data, admin edits and existing orders.
const descriptions = new Map<string, string>(Object.entries({
  "zar-e-noor": "Icy Blue Pure Silk Suit",
  "aabroo": "Black Pure Silk Suit",
  "sahrr": "Blue Pure Silk Suit with Dupatta",
  "elara": "Magenta Embroidered Pure Silk Suit",
  "jahan-ara": "Pastel Peach Zardozi Sheesha Silk Suit",
  "afsana": "Peach Sheesha Silk Suit with Dupatta",
  "koyal": "Black Sheesha Silk Suit",
  "feroza": "Emerald Green Sheesha Silk Suit",
  "anarkali": "Deep Maroon Sheesha Silk Suit",
  "dilara": "Peach Dabka Sheesha Silk Suit",
  "muse": "Purple Sheesha Silk Suit with Dupatta",
  "fiza": "Royal Blue Sheesha Silk Kurta",
  "aabshar": "Magenta to Black Ombre Sheesha Silk Kurta",
  "raqs": "Black Floral Embroidered Sheesha Silk Kurta",
  "zahraa": "Crystal Embellished Sheesha Silk Suit"
}));

export function productSlug(key: string) {
  const description = descriptions.get(key);
  return description ? key + "-" + description.toLowerCase().replaceAll(" ", "-") : key;
}

const originals = new Map(Array.from(descriptions.keys(), key => [productSlug(key), key]));

export function catalogueSlug(slug: string) {
  return originals.get(slug) ?? slug;
}

export function productName(product: { slug: string; name: string }) {
  const description = descriptions.get(product.slug);
  return description ? product.name + " — " + description : product.name;
}
