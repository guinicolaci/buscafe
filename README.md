# Buscafé

Aplicação web para descobrir **cafeterias próximas** com mapa interativo, filtros práticos (café especial, Wi-Fi, tomadas, pet friendly, coworking e aberto agora), cálculo real de distância a pé e rotas no Google Maps.

Funciona **pronto para uso sem precisar configurar `.env`**:
- **Modo padrão (Saúde, São Paulo - SP):** ancorado no Metrô Saúde (`-23.6184, -46.6393`) com cafeterias da região (Av. Jabaquara, Bosque da Saúde, Rua Caramuru, Praça da Árvore e Mirandópolis).
- **Modo ao vivo (GPS + OpenStreetMap):** usa `navigator.geolocation`, geocodificação via **Nominatim** e busca em tempo real de `amenity=cafe` via **Overpass API**, sem chave paga.
- **Extensível com `.env.local`:** arquivo [`.env.example`](./.env.example) pronto para plugar Google Places API ou Mapbox quando desejar.

---

## Demonstração em funcionamento

### Fluxo interativo (Saúde, SP — filtros, seleção no mapa e detalhes)

![Demonstração Buscafé no computador](docs/demo-desktop.gif)

### Capturas reais (Computador e Celular)

| Computador (`1440×900`) | Celular (`390×844`) |
| --- | --- |
| ![Buscafé Desktop](docs/preview-desktop.png) | ![Buscafé Mobile](docs/preview-mobile.png) |

### Mapa e filtros em detalhes

![Filtros e card de detalhes do Buscafé em Saúde, SP](docs/feature-filters.png)

---

## Funcionalidades

- **Mapa interativo real (Leaflet + OpenStreetMap):** zoom, pan, círculo visual de raio (`500 m` a `3 km`), marcadores com nota e transição suave (`flyTo`) ao selecionar qualquer cafeteria.
- **Busca por bairro ou GPS:** pesquise qualquer bairro/cidade do Brasil ou clique em **Perto de mim** para buscar cafeterias reais próximas via Overpass API.
- **Filtros combináveis:** `Aberto agora`, `Café especial`, `Wi-Fi`, `Tomadas`, `Pet friendly`, `Bom para trabalhar` e `Favoritos` (salvos em `localStorage`).
- **Distância e caminhada em tempo real:** cálculo geodésico (fórmula de Haversine) em metros/km e tempo estimado a pé.
- **Responsivo de verdade:** layout split-screen no desktop e alternância **Lista / Mapa** no celular.
- **Rotas e compartilhamento:** botão **Como chegar no Maps** com coordenadas exatas e cópia rápida do endereço.

---

## Stack técnica

- **React 19** + **TypeScript** + **Vite 6**
- **shadcn/ui** (`Button`, `Input`, `Badge`, `Card`, `Dialog`, `Separator`) + **Radix UI**
- **Tailwind CSS v4** + **Leaflet** (mapa interativo + OpenStreetMap) + **Framer Motion** + **Lucide React**

---

## Como rodar localmente

```bash
npm install
npm run dev
```

Para build de produção:

```bash
npm run build
npm run preview
```

### Variáveis de ambiente opcionais

O app funciona **100% sem `.env`**. Caso queira integrar chaves opcionais futuramente, copie o exemplo:

```bash
cp .env.example .env.local
```

---

## Estrutura do projeto

```text
buscafe/
├── docs/                  # Prints reais e GIFs de demonstração
├── src/
│   ├── components/
│   │   ├── BuscafeLogo.tsx   # Marca SVG (xícara + pin de busca)
│   │   └── CoffeeMap.tsx     # Mapa Leaflet interativo com pins e raio
│   ├── data/
│   │   └── saudeCafes.ts     # Dataset Saúde SP, Haversine, Overpass & Nominatim
│   ├── App.tsx               # Interface split-view, filtros, favoritos e rotas
│   ├── index.css             # Tokens e estilos dos pins no mapa
│   └── main.tsx
├── .env.example
└── vite.config.ts
```
