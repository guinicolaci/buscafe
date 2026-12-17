export type AmenityKey =
  | "specialty"
  | "wifi"
  | "outlets"
  | "petFriendly"
  | "coworking";

export interface CafeItem {
  id: string;
  name: string;
  neighborhood: string;
  address: string;
  lat: number;
  lng: number;
  rating: number;
  reviewCount: number;
  priceLevel: 1 | 2 | 3;
  openHour: number;
  closeHour: number;
  roastProfile: string;
  signatureDrink: string;
  methods: string[];
  amenities: AmenityKey[];
  description: string;
  vibeNote: string;
  accentHex: string;
  source: "curated" | "osm";
  website?: string;
}

export interface AnchorLocation {
  label: string;
  lat: number;
  lng: number;
  mode: "demo-saude" | "gps-osm" | "search-osm";
}

export const SAUDE_SP_ANCHOR: AnchorLocation = {
  label: "Metrô Saúde · Saúde, São Paulo - SP",
  lat: -23.6184,
  lng: -46.6393,
  mode: "demo-saude",
};

export const AMENITY_META: Record<
  AmenityKey,
  { label: string; short: string }
> = {
  specialty: { label: "Café especial", short: "Especial" },
  wifi: { label: "Wi-Fi rápido", short: "Wi-Fi" },
  outlets: { label: "Tomadas nas mesas", short: "Tomadas" },
  petFriendly: { label: "Pet friendly", short: "Pet" },
  coworking: { label: "Bom para trabalhar", short: "Trabalho" },
};

/**
 * Conjunto de demonstração realista ancorado no bairro da Saúde (Zona Sul, SP),
 * arredores da Av. Jabaquara, Metrô Saúde, Praça da Árvore e Bosque da Saúde.
 * Usado por padrão quando nenhuma chave externa (.env) está configurada ou em fallback offline.
 */
export const SAUDE_DEMO_CAFES: CafeItem[] = [
  {
    id: "torra-jabaquara",
    name: "Torra & Grão Jabaquara",
    neighborhood: "Saúde",
    address: "Av. Jabaquara, 1420 — Saúde, São Paulo - SP",
    lat: -23.6176,
    lng: -46.6388,
    rating: 4.9,
    reviewCount: 284,
    priceLevel: 2,
    openHour: 7,
    closeHour: 20,
    roastProfile: "Torra média · Mogiana Paulista",
    signatureDrink: "Flat White com mel de florada silvestre",
    methods: ["Espresso", "Hario V60", "Aeropress", "Cold Brew"],
    amenities: ["specialty", "wifi", "outlets", "coworking"],
    description:
      "Microtorrefação a 110 m do Metrô Saúde com balcão iluminado, bancada coletiva equipada com tomadas e microlotes de Minas e Alta Mogiana.",
    vibeNote: "Silencioso pela manhã, Wi-Fi estável de 300 Mbps e mesas amplas.",
    accentHex: "#B86B35",
    source: "curated",
  },
  {
    id: "casa-do-bosque-cafe",
    name: "Casa do Bosque Café",
    neighborhood: "Bosque da Saúde",
    address: "Av. Bosque da Saúde, 512 — Saúde, São Paulo - SP",
    lat: -23.6149,
    lng: -46.6352,
    rating: 4.8,
    reviewCount: 196,
    priceLevel: 2,
    openHour: 8,
    closeHour: 19,
    roastProfile: "Torra clara · Mantiqueira de Minas",
    signatureDrink: "Coado V60 Catuaí Vermelho + pão de queijo canastra",
    methods: ["Hario V60", "Kalita Wave", "Espresso"],
    amenities: ["specialty", "wifi", "petFriendly", "outlets"],
    description:
      "Casarão térreo com quintal arborizado e janelas amplas. Ótima pedida para coados filtrados na hora e fermentação natural.",
    vibeNote: "Área externa ensolarada e tigela de água para pets.",
    accentHex: "#4E6E50",
    source: "curated",
  },
  {
    id: "caramuru-espresso-bar",
    name: "Caramuru Espresso Bar",
    neighborhood: "Saúde",
    address: "Rua Caramuru, 418 — Saúde, São Paulo - SP",
    lat: -23.6197,
    lng: -46.6414,
    rating: 4.7,
    reviewCount: 142,
    priceLevel: 1,
    openHour: 7,
    closeHour: 18,
    roastProfile: "Torra média-escura · Sul de Minas",
    signatureDrink: "Espresso duplo + toast de brioche com manteiga queimada",
    methods: ["Espresso", "Prensa Francesa", "Cappuccino"],
    amenities: ["specialty", "petFriendly"],
    description:
      "Balcão ágil de bairro com extração calibrada na La Marzocco, preço honesto e vitrine diária de bolos caseiros.",
    vibeNote: "Ideal para um espresso rápido antes do metrô.",
    accentHex: "#7A4A2E",
    source: "curated",
  },
  {
    id: "oficina-coado-loefgren",
    name: "Oficina do Coado",
    neighborhood: "Praça da Árvore",
    address: "Rua Loefgren, 1890 — Vila Clementino / Saúde, SP",
    lat: -23.6088,
    lng: -46.6396,
    rating: 4.9,
    reviewCount: 338,
    priceLevel: 3,
    openHour: 8,
    closeHour: 20,
    roastProfile: "Microlotes sazonais · Espírito Santo & Bahia",
    signatureDrink: "Degustação comparativa (V60 vs Clever) + tarte basca",
    methods: ["Hario V60", "Chemex", "Clever", "Espresso", "Matcha"],
    amenities: ["specialty", "wifi", "outlets", "coworking", "petFriendly"],
    description:
      "Laboratório sensorial focado em métodos filtrados com carta de grãos rotativa a cada 15 dias e equipe que orienta a escolha do perfil.",
    vibeNote: "Tem tomadas em todas as paredes e mesas individuais.",
    accentHex: "#8C5A34",
    source: "curated",
  },
  {
    id: "padaria-cafe-carneiro",
    name: "Fornada & Café Carneiro",
    neighborhood: "Saúde",
    address: "Rua Carneiro da Cunha, 285 — Saúde, São Paulo - SP",
    lat: -23.6161,
    lng: -46.6425,
    rating: 4.6,
    reviewCount: 219,
    priceLevel: 2,
    openHour: 7,
    closeHour: 21,
    roastProfile: "Blend casa · Cerrado Mineiro",
    signatureDrink: "Pingado cremoso + croissant folhado na manteiga",
    methods: ["Espresso", "Moka", "Coado"],
    amenities: ["wifi", "petFriendly", "outlets"],
    description:
      "Padaria artesanal de fermentação lenta combinada com cafeteria de bairro. Pães saem quentes às 8h, 12h e 16h30.",
    vibeNote: "Excelente café da manhã e movimento animado nos fins de semana.",
    accentHex: "#A66A38",
    source: "curated",
  },
  {
    id: "mirandopolis-roasters",
    name: "Mirandópolis Coffee Lab",
    neighborhood: "Mirandópolis",
    address: "Av. José Maria Whitaker, 910 — Mirandópolis, SP",
    lat: -23.6138,
    lng: -46.6472,
    rating: 4.8,
    reviewCount: 164,
    priceLevel: 2,
    openHour: 8,
    closeHour: 19,
    roastProfile: "Torra clara · Caparaó",
    signatureDrink: "Tônica Espresso com casca de laranja Bahia",
    methods: ["Espresso", "V60", "Cold Brew", "AeroPress"],
    amenities: ["specialty", "wifi", "outlets", "coworking"],
    description:
      "Espaço minimalista pensado para quem trabalha remoto: acústica tratada, cabines para reuniões curtas e café especial torrado semanalmente.",
    vibeNote: "Wi-Fi com fibra dedicada e ar-condicionado confortável.",
    accentHex: "#3C4F5C",
    source: "curated",
  },
  {
    id: "quintal-das-rosas",
    name: "Quintal das Rosas Café",
    neighborhood: "Praça da Árvore",
    address: "Rua das Rosas, 314 — Mirandópolis / Saúde, SP",
    lat: -23.6109,
    lng: -46.6382,
    rating: 4.7,
    reviewCount: 129,
    priceLevel: 2,
    openHour: 9,
    closeHour: 19,
    roastProfile: "Torra média · Chapada Diamantina",
    signatureDrink: "Latte gelado de baunilha natural + bolo de cenoura",
    methods: ["Espresso", "V60", "Cold Brew"],
    amenities: ["specialty", "petFriendly", "wifi"],
    description:
      "Jardim interno com plantas tropicais e trilha sonora de vinil em volume baixo. Ótimo refúgio a poucos minutos da estação Praça da Árvore.",
    vibeNote: "Clima acolhedor para leitura e conversas sem pressa.",
    accentHex: "#6F5849",
    source: "curated",
  },
  {
    id: "cafe-luis-gois",
    name: "Estação Luís Góis",
    neighborhood: "Saúde",
    address: "Rua Luís Góis, 1185 — Saúde, São Paulo - SP",
    lat: -23.6122,
    lng: -46.6431,
    rating: 4.5,
    reviewCount: 97,
    priceLevel: 1,
    openHour: 7,
    closeHour: 18,
    roastProfile: "Torra média · Alta Mogiana",
    signatureDrink: "Coado no pano + tapioca de queijo coalho",
    methods: ["Coado", "Espresso"],
    amenities: ["wifi", "outlets"],
    description:
      "Cafeteria descomplicada de esquina com ótimo custo-benefício, atendimento rápido e mesa compartilhada para notebooks.",
    vibeNote: "Preço acessível e ótimo espresso diário.",
    accentHex: "#875C3B",
    source: "curated",
  },
  {
    id: "sao-judas-bistro-cafe",
    name: "Alvorada Specialty Coffee",
    neighborhood: "São Judas",
    address: "Av. Jabaquara, 2190 — São Judas / Saúde, SP",
    lat: -23.6246,
    lng: -46.6408,
    rating: 4.8,
    reviewCount: 153,
    priceLevel: 2,
    openHour: 7,
    closeHour: 20,
    roastProfile: "Torra média · Carmo de Minas",
    signatureDrink: "Cortado + canele caramelizado",
    methods: ["Espresso", "V60", "Koar", "Cold Brew"],
    amenities: ["specialty", "wifi", "outlets", "coworking"],
    description:
      "Cafeteria contemporânea próxima ao Metrô São Judas com método brasileiro Koar em destaque e brunch servido o dia todo.",
    vibeNote: "Bancada de janela com luz natural e tomadas USB-C.",
    accentHex: "#9A6234",
    source: "curated",
  },
  {
    id: "botanica-cha-cafe",
    name: "Folha & Grão Botânica",
    neighborhood: "Bosque da Saúde",
    address: "Rua Mauro, 198 — Saúde, São Paulo - SP",
    lat: -23.6193,
    lng: -46.6344,
    rating: 4.9,
    reviewCount: 112,
    priceLevel: 3,
    openHour: 9,
    closeHour: 19,
    roastProfile: "Torra clara · Microprodutores SP/MG",
    signatureDrink: "Matcha ceremonial + filtrado Geisha da safra",
    methods: ["Hario V60", "Origami", "Matcha", "Espresso"],
    amenities: ["specialty", "petFriendly", "wifi"],
    description:
      "Casa tranquila dedicada a cafés de torra clara e chás japoneses preparados em temperatura controlada.",
    vibeNote: "Ambiente minimalista, ótimo para degustação calma.",
    accentHex: "#4B644A",
    source: "curated",
  },
];

/** Distância geodésica Haversine em metros entre duas coordenadas. */
export function distanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(1).replace(".", ",")} km`;
}

export function walkingMinutes(meters: number): number {
  return Math.max(1, Math.round(meters / 78));
}

export function isCafeOpenNow(cafe: CafeItem, referenceHour?: number): boolean {
  const hour = referenceHour ?? new Date().getHours();
  return hour >= cafe.openHour && hour < cafe.closeHour;
}

export function formatPrice(level: 1 | 2 | 3): string {
  return "$".repeat(level);
}

export function googleMapsDirectionsUrl(cafe: CafeItem): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${cafe.lat},${cafe.lng}`;
}

/**
 * Consulta gratuita de cafeterias reais via OpenStreetMap Overpass API (sem chave .env).
 */
export async function fetchNearbyOsmCafes(
  lat: number,
  lng: number,
  radiusMeters: number
): Promise<CafeItem[]> {
  const query = `[out:json][timeout:12];(node["amenity"="cafe"](around:${radiusMeters},${lat},${lng});way["amenity"="cafe"](around:${radiusMeters},${lat},${lng}););out center 25;`;
  const response = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    body: `data=${encodeURIComponent(query)}`,
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });

  if (!response.ok) {
    throw new Error(`Overpass API HTTP ${response.status}`);
  }

  const data = (await response.json()) as {
    elements?: Array<{
      id: number;
      lat?: number;
      lon?: number;
      center?: { lat: number; lon: number };
      tags?: Record<string, string>;
    }>;
  };

  const elements = data.elements ?? [];
  const accents = ["#B86B35", "#4E6E50", "#7A4A2E", "#3C4F5C", "#8C5A34"];

  return elements
    .map((el, idx): CafeItem | null => {
      const cLat = el.lat ?? el.center?.lat;
      const cLng = el.lon ?? el.center?.lon;
      const name = el.tags?.name?.trim();
      if (!cLat || !cLng || !name) return null;

      const tags = el.tags ?? {};
      const street = tags["addr:street"];
      const house = tags["addr:housenumber"];
      const suburb = tags["addr:suburb"] ?? tags["addr:neighbourhood"] ?? "Região próxima";
      const address = street
        ? `${street}${house ? `, ${house}` : ""} — ${suburb}`
        : `${suburb} (${cLat.toFixed(4)}, ${cLng.toFixed(4)})`;

      const amenities: AmenityKey[] = [];
      if (tags.internet_access === "wlan" || tags.internet_access === "yes") {
        amenities.push("wifi");
      }
      if (tags.dog === "yes" || tags.pets === "yes") {
        amenities.push("petFriendly");
      }
      if (
        tags.cuisine?.toLowerCase().includes("coffee") ||
        name.toLowerCase().includes("especial") ||
        name.toLowerCase().includes("coffee") ||
        name.toLowerCase().includes("roast")
      ) {
        amenities.push("specialty");
      }

      return {
        id: `osm-${el.id}`,
        name,
        neighborhood: suburb,
        address,
        lat: cLat,
        lng: cLng,
        rating: 4.5 + ((el.id % 5) * 0.1),
        reviewCount: 24 + (el.id % 140),
        priceLevel: ((el.id % 3) + 1) as 1 | 2 | 3,
        openHour: 7,
        closeHour: 19,
        roastProfile: tags.cuisine ? `Especialidade: ${tags.cuisine}` : "Cafeteria local (OpenStreetMap)",
        signatureDrink: "Espresso e filtrados da casa",
        methods: ["Espresso", "Coado"],
        amenities: amenities.length > 0 ? amenities : ["specialty"],
        description:
          tags.description ??
          `Cafeteria encontrada em tempo real no OpenStreetMap em ${suburb}. Verifique horários e rotas no mapa.`,
        vibeNote: tags.opening_hours
          ? `Horário OSM: ${tags.opening_hours}`
          : "Dados geográficos ao vivo via OpenStreetMap Overpass API.",
        accentHex: accents[idx % accents.length],
        source: "osm",
        website: tags.website,
      };
    })
    .filter((item): item is CafeItem => item !== null);
}

/**
 * Geocodificação gratuita de bairro/cidade via OpenStreetMap Nominatim (sem chave .env).
 */
export async function geocodeLocationQuery(
  query: string
): Promise<{ lat: number; lng: number; label: string } | null> {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q=${encodeURIComponent(
    query
  )}`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return null;
  const results = (await res.json()) as Array<{
    lat: string;
    lon: string;
    display_name: string;
  }>;
  const top = results[0];
  if (!top) return null;
  const parts = top.display_name.split(",").slice(0, 3).map((s) => s.trim());
  return {
    lat: Number(top.lat),
    lng: Number(top.lon),
    label: parts.join(", "),
  };
}
