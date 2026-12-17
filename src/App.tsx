import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Clock,
  Coffee,
  Compass,
  Copy,
  ExternalLink,
  Heart,
  List,
  Loader2,
  Map as MapIcon,
  MapPin,
  Navigation,
  PlugZap,
  Search,
  Sparkles,
  Star,
  Wifi,
  X,
} from "lucide-react";
import { BuscafeLogo } from "./components/BuscafeLogo";
import { CoffeeMap } from "./components/CoffeeMap";
import {
  Badge,
  Button,
  Card,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Separator,
} from "./components/ui/shadcn";
import {
  AMENITY_META,
  SAUDE_DEMO_CAFES,
  SAUDE_SP_ANCHOR,
  distanceMeters,
  fetchNearbyOsmCafes,
  formatDistance,
  formatPrice,
  geocodeLocationQuery,
  googleMapsDirectionsUrl,
  isCafeOpenNow,
  walkingMinutes,
  type AmenityKey,
  type AnchorLocation,
  type CafeItem,
} from "./data/saudeCafes";

type SortBy = "distance" | "rating" | "price";
type MobileTab = "list" | "map";

const FAVORITES_KEY = "buscafe:favorites:v1";

function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return ["torra-jabaquara"];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return ["torra-jabaquara"];
  }
}

export default function App() {
  const [anchor, setAnchor] = useState<AnchorLocation>(SAUDE_SP_ANCHOR);
  const [cafes, setCafes] = useState<CafeItem[]>(SAUDE_DEMO_CAFES);
  const [searchText, setSearchText] = useState("");
  const [regionInput, setRegionInput] = useState("");
  const [radiusMeters, setRadiusMeters] = useState<number>(1500);
  const [activeAmenities, setActiveAmenities] = useState<AmenityKey[]>([]);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sortBy, setSortBy] = useState<SortBy>("distance");
  const [selectedId, setSelectedId] = useState<string | null>("torra-jabaquara");
  const [favorites, setFavorites] = useState<string[]>(loadFavorites);
  const [mobileTab, setMobileTab] = useState<MobileTab>("list");
  const [loadingGeo, setLoadingGeo] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Em horários de madrugada no modo demonstração Saúde SP, usa referência de 10h para ilustrar fluxo diurno
  const referenceHour = useMemo(() => {
    const nowHour = new Date().getHours();
    if (anchor.mode === "demo-saude" && (nowHour < 7 || nowHour >= 21)) {
      return 10;
    }
    return nowHour;
  }, [anchor.mode]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      /* ignore storage quota errors */
    }
  }, [favorites]);

  const toggleAmenity = (key: AmenityKey) => {
    setActiveAmenities((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleUseMyLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setStatusNotice(
        "Geolocalização indisponível neste navegador — exibindo Saúde, SP."
      );
      return;
    }
    setLoadingGeo(true);
    setStatusNotice(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const nextAnchor: AnchorLocation = {
          label: `Sua localização (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`,
          lat: latitude,
          lng: longitude,
          mode: "gps-osm",
        };
        setAnchor(nextAnchor);
        try {
          const liveCafes = await fetchNearbyOsmCafes(
            latitude,
            longitude,
            Math.max(radiusMeters, 1500)
          );
          if (liveCafes.length > 0) {
            setCafes(liveCafes);
            setSelectedId(liveCafes[0].id);
            setStatusNotice(
              `${liveCafes.length} cafeterias reais encontradas via OpenStreetMap.`
            );
          } else {
            setStatusNotice(
              "Nenhuma cafeteria cadastrada no OSM nesse raio — aumente o raio ou volte para Saúde, SP."
            );
          }
        } catch {
          setStatusNotice(
            "Overpass API indisponível no momento — mantendo exemplo de Saúde, SP."
          );
          setAnchor(SAUDE_SP_ANCHOR);
          setCafes(SAUDE_DEMO_CAFES);
        } finally {
          setLoadingGeo(false);
        }
      },
      () => {
        setLoadingGeo(false);
        setStatusNotice(
          "Permissão de localização recusada — continuando no exemplo Saúde, SP."
        );
      },
      { enableHighAccuracy: true, timeout: 9000 }
    );
  }, [radiusMeters]);

  const handleSearchRegion = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = regionInput.trim();
    if (!q) return;
    setLoadingGeo(true);
    setStatusNotice(null);
    try {
      const geo = await geocodeLocationQuery(q);
      if (!geo) {
        setStatusNotice(`Região "${q}" não encontrada.`);
        setLoadingGeo(false);
        return;
      }
      const nextAnchor: AnchorLocation = {
        label: geo.label,
        lat: geo.lat,
        lng: geo.lng,
        mode: "search-osm",
      };
      setAnchor(nextAnchor);
      const liveCafes = await fetchNearbyOsmCafes(geo.lat, geo.lng, radiusMeters);
      if (liveCafes.length > 0) {
        setCafes(liveCafes);
        setSelectedId(liveCafes[0].id);
        setStatusNotice(
          `${liveCafes.length} cafeterias reais carregadas em ${geo.label}.`
        );
      } else {
        setCafes([]);
        setSelectedId(null);
        setStatusNotice(
          `Nenhuma cafeteria encontrada no raio de ${formatDistance(radiusMeters)} em ${geo.label}.`
        );
      }
    } catch {
      setStatusNotice(
        "Falha ao consultar OpenStreetMap agora — tente novamente ou use o modo Saúde, SP."
      );
    } finally {
      setLoadingGeo(false);
    }
  };

  const resetToSaudeDemo = () => {
    setAnchor(SAUDE_SP_ANCHOR);
    setCafes(SAUDE_DEMO_CAFES);
    setRegionInput("");
    setSearchText("");
    setActiveAmenities([]);
    setOnlyOpen(false);
    setOnlyFavorites(false);
    setRadiusMeters(1500);
    setSelectedId("torra-jabaquara");
    setStatusNotice(null);
  };

  const filteredCafes = useMemo(() => {
    const q = searchText.trim().toLowerCase();

    return cafes
      .map((cafe) => ({
        ...cafe,
        distance: distanceMeters(anchor.lat, anchor.lng, cafe.lat, cafe.lng),
        openNow: isCafeOpenNow(cafe, referenceHour),
      }))
      .filter((cafe) => {
        if (cafe.distance > radiusMeters) return false;
        if (onlyOpen && !cafe.openNow) return false;
        if (onlyFavorites && !favorites.includes(cafe.id)) return false;
        if (
          activeAmenities.length > 0 &&
          !activeAmenities.every((a) => cafe.amenities.includes(a))
        ) {
          return false;
        }
        if (q) {
          const hay = [
            cafe.name,
            cafe.neighborhood,
            cafe.address,
            cafe.signatureDrink,
            cafe.roastProfile,
            ...cafe.methods,
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "rating") return b.rating - a.rating || a.distance - b.distance;
        if (sortBy === "price") return a.priceLevel - b.priceLevel || a.distance - b.distance;
        return a.distance - b.distance;
      });
  }, [
    cafes,
    anchor.lat,
    anchor.lng,
    radiusMeters,
    onlyOpen,
    onlyFavorites,
    favorites,
    activeAmenities,
    searchText,
    sortBy,
    referenceHour,
  ]);

  const selectedCafe = useMemo(
    () =>
      filteredCafes.find((c) => c.id === selectedId) ?? filteredCafes[0] ?? null,
    [filteredCafes, selectedId]
  );

  const handleCopyAddress = async (cafe: CafeItem) => {
    try {
      await navigator.clipboard.writeText(cafe.address);
      setCopiedId(cafe.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#F7F3EC] text-[#1F1611]">
      {/* Top Navigation & Controls */}
      <header className="shrink-0 border-b border-[#E3D9CA] bg-[#FBF8F3]/95 backdrop-blur-sm">
        <div className="mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <BuscafeLogo className="size-9 shrink-0 shadow-xs" />
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-[20px] font-semibold leading-none tracking-[-0.02em] text-[#231610]">
                  Buscafé
                </span>
                <span className="rounded-full bg-[#EFE6D8] px-2 py-0.5 font-mono text-[10px] font-medium text-[#6C523D]">
                  {anchor.mode === "demo-saude" ? "Saúde, SP" : "OSM ao vivo"}
                </span>
              </div>
              <p className="mt-0.5 flex items-center gap-1 text-[12px] text-[#6E5A49]">
                <MapPin className="size-3 shrink-0 text-[#C87D3B]" />
                <span className="max-w-[210px] truncate sm:max-w-[320px]">
                  {anchor.label}
                </span>
              </p>
            </div>
          </div>

          {/* Location & GPS Actions */}
          <div className="flex flex-1 items-center justify-end gap-2 sm:flex-initial">
            <form
              onSubmit={handleSearchRegion}
              className="hidden items-center overflow-hidden rounded-full border border-[#DFD3C2] bg-white pl-3 pr-1 transition-colors focus-within:border-[#C87D3B] md:flex"
            >
              <Compass className="size-3.5 text-[#8A725E]" />
              <input
                type="text"
                value={regionInput}
                onChange={(e) => setRegionInput(e.target.value)}
                placeholder="Buscar outro bairro (ex: Pinheiros, SP)..."
                aria-label="Buscar outro bairro ou cidade"
                className="h-9 w-56 bg-transparent px-2 text-[12.5px] text-[#1F1611] outline-none placeholder:text-[#9A8573]"
              />
              <button
                type="submit"
                disabled={loadingGeo}
                className="cursor-pointer rounded-full bg-[#231610] px-3 py-1.5 text-[11.5px] font-medium text-[#F7F3EC] transition-colors hover:bg-[#3A251B] disabled:opacity-50"
              >
                Ir
              </button>
            </form>

            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={loadingGeo}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFD3C2] bg-white px-3 py-2 text-[12px] font-medium text-[#231610] transition-colors hover:border-[#C87D3B] hover:bg-[#FBF6EE] disabled:opacity-60"
            >
              {loadingGeo ? (
                <Loader2 className="size-3.5 animate-spin text-[#C87D3B]" />
              ) : (
                <Navigation className="size-3.5 text-[#C87D3B]" />
              )}
              <span className="hidden sm:inline">Perto de mim</span>
              <span className="sm:hidden">GPS</span>
            </button>

            {anchor.mode !== "demo-saude" && (
              <button
                type="button"
                onClick={resetToSaudeDemo}
                className="cursor-pointer rounded-full bg-[#EFE6D8] px-3 py-2 text-[12px] font-medium text-[#5A422F] transition-colors hover:bg-[#E5D7C3]"
              >
                Voltar p/ Saúde, SP
              </button>
            )}
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="border-t border-[#ECE3D6] bg-[#F7F3EC]/90 px-4 py-2.5 lg:px-6">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            {/* Search input + Radius */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1 lg:w-72 lg:flex-none">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-[#8C7563]" />
                <Input
                  type="search"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Filtrar por nome, V60, rua, coworking..."
                  aria-label="Filtrar cafeterias"
                  className="pl-8.5"
                />
              </div>

              <div className="flex shrink-0 items-center gap-1 rounded-lg border border-[#DFD3C2] bg-white p-0.5">
                {[500, 1000, 1500, 3000].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRadiusMeters(r)}
                    className={`cursor-pointer rounded-md px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                      radiusMeters === r
                        ? "bg-[#231610] text-[#F7F3EC]"
                        : "text-[#6E5A49] hover:text-[#231610]"
                    }`}
                  >
                    {r < 1000 ? `${r}m` : `${r / 1000}km`}
                  </button>
                ))}
              </div>
            </div>

            {/* Amenity chips */}
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0">
              <button
                type="button"
                aria-pressed={onlyOpen}
                onClick={() => setOnlyOpen((v) => !v)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                  onlyOpen
                    ? "border-[#2D5A3D] bg-[#2D5A3D] text-white"
                    : "border-[#DFD3C2] bg-white text-[#4A382B] hover:border-[#C87D3B]"
                }`}
              >
                <Clock className="size-3" />
                <span>Aberto agora</span>
              </button>

              {(Object.keys(AMENITY_META) as AmenityKey[]).map((key) => {
                const active = activeAmenities.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleAmenity(key)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                      active
                        ? "border-[#231610] bg-[#231610] text-[#F7F3EC]"
                        : "border-[#DFD3C2] bg-white text-[#4A382B] hover:border-[#C87D3B]"
                    }`}
                  >
                    {key === "specialty" && <Sparkles className="size-3" />}
                    {key === "wifi" && <Wifi className="size-3" />}
                    {key === "outlets" && <PlugZap className="size-3" />}
                    <span>{AMENITY_META[key].short}</span>
                  </button>
                );
              })}

              <button
                type="button"
                aria-pressed={onlyFavorites}
                onClick={() => setOnlyFavorites((v) => !v)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                  onlyFavorites
                    ? "border-[#B84A39] bg-[#B84A39] text-white"
                    : "border-[#DFD3C2] bg-white text-[#4A382B] hover:border-[#B84A39]"
                }`}
              >
                <Heart className="size-3" />
                <span>Favoritos ({favorites.length})</span>
              </button>
            </div>
          </div>

          {statusNotice && (
            <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-[#EFE6D8] px-3 py-1.5 text-[12px] text-[#4E3826]">
              <span>{statusNotice}</span>
              <button
                type="button"
                onClick={() => setStatusNotice(null)}
                aria-label="Fechar aviso"
                className="cursor-pointer text-[#6E5A49] hover:text-[#231610]"
              >
                <X className="size-3.5" />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Mobile View Switcher (Lista vs Mapa) */}
      <div className="flex shrink-0 items-center justify-between border-b border-[#E3D9CA] bg-[#FBF8F3] px-4 py-2 lg:hidden">
        <span className="font-mono text-[11.5px] text-[#6E5A49]">
          <strong className="font-semibold text-[#231610]">
            {filteredCafes.length}
          </strong>{" "}
          {filteredCafes.length === 1 ? "cafeteria" : "cafeterias"} até{" "}
          {formatDistance(radiusMeters)}
        </span>

        <div className="inline-flex rounded-lg border border-[#DFD3C2] bg-white p-0.5">
          <button
            type="button"
            onClick={() => setMobileTab("list")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium ${
              mobileTab === "list"
                ? "bg-[#231610] text-[#F7F3EC]"
                : "text-[#6E5A49]"
            }`}
          >
            <List className="size-3.5" />
            <span>Lista</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("map")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium ${
              mobileTab === "map"
                ? "bg-[#231610] text-[#F7F3EC]"
                : "text-[#6E5A49]"
            }`}
          >
            <MapIcon className="size-3.5" />
            <span>Mapa</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <main className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Left Sidebar: Cafe List */}
        <section
          aria-label="Lista de cafeterias"
          className={`${
            mobileTab === "list" ? "flex" : "hidden"
          } w-full flex-col border-r border-[#E3D9CA] bg-[#FBF8F3] lg:flex lg:w-[410px] xl:w-[440px]`}
        >
          <div className="hidden items-center justify-between border-b border-[#ECE3D6] px-4 py-2.5 lg:flex">
            <p className="text-[12.5px] text-[#6E5A49]">
              <span className="font-mono font-medium text-[#231610]">
                {filteredCafes.length}
              </span>{" "}
              {filteredCafes.length === 1 ? "cafeteria" : "cafeterias"} no raio
              de {formatDistance(radiusMeters)}
            </p>
            <div className="flex items-center gap-1 text-[11.5px]">
              {(
                [
                  ["distance", "Perto"],
                  ["rating", "Nota"],
                  ["price", "Preço"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSortBy(key)}
                  className={`cursor-pointer rounded-md px-2 py-1 font-medium transition-colors ${
                    sortBy === key
                      ? "bg-[#EFE6D8] text-[#231610]"
                      : "text-[#8A725E] hover:text-[#231610]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto p-3 lg:p-4">
            {filteredCafes.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#D6C8B4] bg-[#F7F3EC] p-6 text-center">
                <Coffee className="mx-auto size-7 text-[#A3846B]" />
                <p className="mt-2 font-serif text-[16px] font-medium text-[#231610]">
                  Nenhuma cafeteria com esses filtros
                </p>
                <p className="mt-1 text-[13px] text-[#6E5A49]">
                  Tente ampliar o raio de busca ou remover alguns filtros ativos.
                </p>
                <button
                  type="button"
                  onClick={resetToSaudeDemo}
                  className="mt-4 cursor-pointer rounded-full bg-[#231610] px-4 py-1.5 text-[12px] font-medium text-[#F7F3EC]"
                >
                  Limpar filtros
                </button>
              </div>
            ) : (
              filteredCafes.map((cafe) => {
                const isSelected = selectedCafe?.id === cafe.id;
                const isFav = favorites.includes(cafe.id);
                return (
                  <article
                    key={cafe.id}
                    onClick={() => {
                      setSelectedId(cafe.id);
                    }}
                    className={`group cursor-pointer rounded-xl border p-3.5 transition-all ${
                      isSelected
                        ? "border-[#C87D3B] bg-white shadow-[0_6px_22px_rgba(35,22,16,0.08)]"
                        : "border-[#E6DDD0] bg-white/80 hover:border-[#D3C3AE] hover:bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-block size-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: cafe.accentHex }}
                          />
                          <h2 className="truncate font-serif text-[16px] font-semibold leading-snug text-[#1F1611]">
                            {cafe.name}
                          </h2>
                        </div>
                        <p className="mt-0.5 truncate text-[12px] text-[#755F4D]">
                          {cafe.neighborhood} · {cafe.roastProfile}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F0E6] px-2 py-0.5 font-mono text-[11.5px] font-medium text-[#231610]">
                          <Star className="size-3 fill-[#C87D3B] text-[#C87D3B]" />
                          {cafe.rating.toFixed(1).replace(".", ",")}
                        </span>
                        <button
                          type="button"
                          aria-label={
                            isFav ? "Remover dos favoritos" : "Favoritar cafeteria"
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(cafe.id);
                          }}
                          className="grid size-7 cursor-pointer place-items-center rounded-full text-[#9B8573] transition-colors hover:bg-[#F5ECE0] hover:text-[#B84A39]"
                        >
                          <Heart
                            className={`size-3.5 ${
                              isFav ? "fill-[#B84A39] text-[#B84A39]" : ""
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-[#574537]">
                      {cafe.description}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1E9DD] pt-2.5 text-[11.5px]">
                      <div className="flex items-center gap-2 font-mono text-[#5B483A]">
                        <span>{formatDistance(cafe.distance)}</span>
                        <span className="text-[#C7B8A5]">·</span>
                        <span>{walkingMinutes(cafe.distance)} min a pé</span>
                        <span className="text-[#C7B8A5]">·</span>
                        <span>{formatPrice(cafe.priceLevel)}</span>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          cafe.openNow ? "text-[#25603B]" : "text-[#9A4B3C]"
                        }`}
                      >
                        <span
                          className={`size-1.5 rounded-full ${
                            cafe.openNow ? "bg-[#2D7A4B]" : "bg-[#B84A39]"
                          }`}
                        />
                        {cafe.openNow
                          ? `Aberto até ${cafe.closeHour}h`
                          : `Abre às ${cafe.openHour}h`}
                      </span>
                    </div>

                    {/* Quick mobile action to inspect on map */}
                    <div className="mt-2.5 flex items-center gap-2 lg:hidden">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(cafe.id);
                          setMobileTab("map");
                        }}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#231610] py-1.5 text-[12px] font-medium text-[#F7F3EC]"
                      >
                        <MapIcon className="size-3.5" />
                        <span>Ver no mapa</span>
                      </button>
                      <a
                        href={googleMapsDirectionsUrl(cafe)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DFD3C2] bg-[#FBF8F3] px-3 py-1.5 text-[12px] font-medium text-[#231610]"
                      >
                        <span>Rota</span>
                        <ExternalLink className="size-3" />
                      </a>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* Right Area: Interactive Leaflet Map + Floating Cafe Detail Card */}
        <section
          aria-label="Mapa de cafeterias"
          className={`${
            mobileTab === "map"
              ? "relative flex flex-1 flex-col"
              : "pointer-events-none invisible absolute inset-0 flex flex-col"
          } lg:pointer-events-auto lg:visible lg:relative lg:flex lg:flex-1`}
        >
          <CoffeeMap
            anchor={anchor}
            cafes={filteredCafes}
            selectedId={selectedCafe?.id ?? null}
            radiusMeters={radiusMeters}
            visible={mobileTab === "map"}
            onSelect={(id) => setSelectedId(id)}
          />

          {/* Floating Selected Cafe Card */}
          <AnimatePresence mode="wait">
            {selectedCafe && (
              <motion.aside
                key={selectedCafe.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.22 }}
                className="pointer-events-auto absolute bottom-3 left-3 right-3 z-[450] max-w-[460px] rounded-2xl border border-[#DFD3C2] bg-[#FBF8F3]/96 p-4 shadow-[0_14px_36px_rgba(35,22,16,0.2)] backdrop-blur-md sm:bottom-5 sm:left-5 sm:right-auto"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10.5px] font-medium text-white"
                        style={{ backgroundColor: selectedCafe.accentHex }}
                      >
                        <Coffee className="size-3" />
                        {selectedCafe.neighborhood}
                      </span>
                      <span className="font-mono text-[11px] text-[#6E5A49]">
                        {formatDistance(selectedCafe.distance)} ·{" "}
                        {walkingMinutes(selectedCafe.distance)} min a pé
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-serif text-[19px] font-semibold leading-tight text-[#1F1611]">
                      {selectedCafe.name}
                    </h3>
                    <p className="mt-0.5 text-[12px] text-[#6E5A49]">
                      {selectedCafe.address}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#231610] px-2.5 py-1 font-mono text-[12px] font-medium text-[#F7F3EC]">
                      <Star className="size-3 fill-[#C87D3B] text-[#C87D3B]" />
                      {selectedCafe.rating.toFixed(1).replace(".", ",")}
                    </span>
                    <span className="mt-1 font-mono text-[10.5px] text-[#8A725E]">
                      {selectedCafe.reviewCount} avaliações
                    </span>
                  </div>
                </div>

                {/* Signature drink & methods */}
                <div className="mt-3 rounded-xl border border-[#EAE0D2] bg-white/85 px-3 py-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#9A7250]">
                    Destaque da casa
                  </p>
                  <p className="mt-0.5 text-[12.5px] font-medium text-[#231610]">
                    {selectedCafe.signatureDrink}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {selectedCafe.methods.map((method) => (
                      <span
                        key={method}
                        className="rounded-md bg-[#F3ECE1] px-2 py-0.5 font-mono text-[10.5px] text-[#5B4636]"
                      >
                        {method}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="mt-2.5 text-[12px] text-[#5E4B3C]">
                  {selectedCafe.vibeNote}
                </p>

                {/* Actions */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button asChild className="flex-1 rounded-xl">
                    <a
                      href={googleMapsDirectionsUrl(selectedCafe)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Navigation className="size-3.5 text-[#C87D3B]" />
                      <span>Como chegar</span>
                      <ExternalLink className="size-3 opacity-75" />
                    </a>
                  </Button>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="secondary" className="rounded-xl">
                        <span>Detalhes</span>
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <div className="flex items-center gap-2">
                          <Badge variant="warm">{selectedCafe.neighborhood}</Badge>
                          <Badge variant="default">
                            ★ {selectedCafe.rating.toFixed(1).replace(".", ",")}
                          </Badge>
                        </div>
                        <DialogTitle>{selectedCafe.name}</DialogTitle>
                        <DialogDescription>{selectedCafe.address}</DialogDescription>
                      </DialogHeader>

                      <Separator className="my-4" />

                      <div className="space-y-3 text-[13px]">
                        <p className="leading-relaxed text-[#4A382B]">
                          {selectedCafe.description}
                        </p>
                        <Card className="p-3.5">
                          <p className="font-mono text-[10.5px] uppercase text-[#9A7250]">
                            Perfil &amp; Destaque
                          </p>
                          <p className="mt-1 font-medium text-[#231610]">
                            {selectedCafe.signatureDrink}
                          </p>
                          <p className="mt-0.5 text-[12px] text-[#6E5A49]">
                            {selectedCafe.roastProfile} · {selectedCafe.openHour}h às{" "}
                            {selectedCafe.closeHour}h
                          </p>
                        </Card>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedCafe.amenities.map((a) => (
                            <Badge key={a} variant="outline">
                              {AMENITY_META[a].label}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button
                    variant="outline"
                    className="rounded-xl"
                    onClick={() => handleCopyAddress(selectedCafe)}
                  >
                    {copiedId === selectedCafe.id ? (
                      <>
                        <Check className="size-3.5 text-[#2D7A4B]" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5 text-[#7D6654]" />
                        <span>Endereço</span>
                      </>
                    )}
                  </Button>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}
