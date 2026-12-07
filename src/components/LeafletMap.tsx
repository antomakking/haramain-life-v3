import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { MapPoi } from '../data/portal';

const COLORS: Record<MapPoi['category'], string> = {
  gate: '#13261D',
  sacred: '#B07A12',
  health: '#C62828',
  hotel: '#1D5C8C',
  food: '#C2571B',
  museum: '#6B4A9B',
};
const DEFAULT_LABEL: Record<MapPoi['category'], string> = { gate: 'G', sacred: '★', health: '+', hotel: 'H', food: '•', museum: 'M' };

function markerIcon(poi: MapPoi, selected: boolean) {
  const label = poi.gateNo ?? DEFAULT_LABEL[poi.category];
  const bg = selected ? '#E2B24C' : COLORS[poi.category];
  const fg = selected ? '#13261D' : '#FFFFFF';
  const size = selected ? 40 : 32;
  return L.divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<span style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:50%;background:${bg};color:${fg};border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3);font:800 11px 'Plus Jakarta Sans',sans-serif">${label}</span>`,
  });
}

/** Peta OpenStreetMap dengan titik gerbang, titik suci, dan layanan kesehatan. */
export function LeafletMap({
  center,
  zoom,
  pois,
  selectedId,
  onSelect,
  label,
}: {
  center: [number, number];
  zoom: number;
  pois: MapPoi[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  label: string;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    if (!el.current) return;
    const m = L.map(el.current, { zoomControl: true, attributionControl: true }).setView(center, zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      subdomains: 'abc',
      attribution: '© OpenStreetMap',
    }).addTo(m);
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    map.current?.setView(center, zoom);
  }, [center, zoom]);

  useEffect(() => {
    const g = layer.current;
    if (!g) return;
    g.clearLayers();
    for (const p of pois) {
      L.marker(p.coords, { icon: markerIcon(p, p.id === selectedId), title: p.name.id, keyboard: true, zIndexOffset: p.id === selectedId ? 1000 : 0 })
        .on('click', () => onSelectRef.current(p.id))
        .addTo(g);
    }
  }, [pois, selectedId]);

  useEffect(() => {
    const p = pois.find((x) => x.id === selectedId);
    if (p && map.current) map.current.panTo(p.coords, { animate: true });
  }, [selectedId, pois]);

  return <div ref={el} role="region" aria-label={label} className="relative isolate z-0 h-[300px] w-full overflow-hidden rounded-[22px] border border-line" />;
}
