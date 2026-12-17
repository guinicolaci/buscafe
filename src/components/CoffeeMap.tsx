import { useEffect, useRef } from "react";
import L from "leaflet";
import type { AnchorLocation, CafeItem } from "../data/saudeCafes";

interface CoffeeMapProps {
  anchor: AnchorLocation;
  cafes: Array<CafeItem & { distance: number }>;
  selectedId: string | null;
  radiusMeters: number;
  visible?: boolean;
  onSelect: (id: string) => void;
}

export function CoffeeMap({
  anchor,
  cafes,
  selectedId,
  radiusMeters,
  visible = true,
  onSelect,
}: CoffeeMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const anchorLayerRef = useRef<L.LayerGroup | null>(null);

  // Initialize Leaflet map once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [anchor.lat, anchor.lng],
      zoom: 15,
      zoomControl: false,
      scrollWheelZoom: true,
    });

    L.control.zoom({ position: "bottomright" }).addTo(map);

    // OpenStreetMap tiles gratuitos (zero API key / sem .env)
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    anchorLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const ro = new ResizeObserver(() => {
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        map.invalidateSize({ animate: false });
      }
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refresh map layout when mobile switches from Lista -> Mapa
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !visible) return;
    const id = window.setTimeout(() => {
      map.invalidateSize({ animate: false });
    }, 60);
    return () => window.clearTimeout(id);
  }, [visible]);

  // Update anchor marker & radius circle when location or radius changes
  useEffect(() => {
    const map = mapRef.current;
    const layer = anchorLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    L.circle([anchor.lat, anchor.lng], {
      radius: radiusMeters,
      color: "#C87D3B",
      weight: 1.5,
      dashArray: "6 6",
      fillColor: "#C87D3B",
      fillOpacity: 0.08,
      interactive: false,
    }).addTo(layer);

    const userIcon = L.divIcon({
      className: "buscafe-marker-wrapper",
      html: `<div class="buscafe-user-pin" title="${anchor.label}"></div>`,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });

    L.marker([anchor.lat, anchor.lng], {
      icon: userIcon,
      interactive: false,
      zIndexOffset: 500,
    }).addTo(layer);

    const size = map.getSize();
    const targetZoom =
      radiusMeters <= 1000 ? 15 : radiusMeters <= 2000 ? 14 : 13;
    if (size.x > 0 && size.y > 0) {
      map.flyTo([anchor.lat, anchor.lng], targetZoom, { duration: 0.65 });
    } else {
      map.setView([anchor.lat, anchor.lng], targetZoom, { animate: false });
    }
  }, [anchor.lat, anchor.lng, anchor.label, radiusMeters]);

  // Render cafe markers whenever filtered list or selection changes
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    cafes.forEach((cafe) => {
      const isSelected = cafe.id === selectedId;
      const safeName = cafe.name.replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const icon = L.divIcon({
        className: "buscafe-marker-wrapper",
        html: `<button type="button" class="buscafe-pin ${
          isSelected ? "buscafe-pin--active" : ""
        }" aria-label="${safeName}"><span class="buscafe-pin-dot"></span><span>${cafe.rating
          .toFixed(1)
          .replace(".", ",")}</span></button>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([cafe.lat, cafe.lng], {
        icon,
        zIndexOffset: isSelected ? 1000 : 100,
      });

      marker.on("click", () => onSelect(cafe.id));
      marker.addTo(layer);
    });
  }, [cafes, selectedId, onSelect]);

  // Smoothly focus selected cafe
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const cafe = cafes.find((c) => c.id === selectedId);
    if (!cafe) return;
    const size = map.getSize();
    if (size.x > 0 && size.y > 0) {
      map.flyTo([cafe.lat, cafe.lng], Math.max(map.getZoom(), 15), {
        duration: 0.55,
      });
    } else {
      map.setView([cafe.lat, cafe.lng], 15, { animate: false });
    }
  }, [selectedId, cafes]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      aria-label="Mapa interativo de cafeterias próximas"
    />
  );
}
