"use client";

import { useEffect, useRef } from "react";

type Props = { latitude: number | null; longitude: number | null; onPick: (latitude: number, longitude: number) => void };

export default function LocationPicker({ latitude, longitude, onPick }: Props) {
  const elementRef = useRef<HTMLDivElement | null>(null);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

  useEffect(() => {
    if (!elementRef.current) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    void import("leaflet").then(({ default: leaflet }) => {
      if (cancelled || !elementRef.current) return;
      const center: [number, number] = [latitude ?? 50.8, longitude ?? 10.5];
      const map = leaflet.map(elementRef.current, { zoomControl: true, scrollWheelZoom: true }).setView(center, latitude == null ? 4 : 10);
      leaflet.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap contributors", maxZoom: 19 }).addTo(map);
      const marker = latitude != null && longitude != null ? leaflet.marker([latitude, longitude]).addTo(map) : null;
      map.on("click", (event: { latlng: { lat: number; lng: number } }) => {
        marker?.remove();
        leaflet.marker([event.latlng.lat, event.latlng.lng]).addTo(map);
        pickRef.current(event.latlng.lat, event.latlng.lng);
      });
      cleanup = () => map.remove();
    });
    return () => { cancelled = true; cleanup?.(); };
  }, [latitude, longitude]);

  return <div ref={elementRef} className="location-picker" aria-label="Clique no mapa para escolher a localização" />;
}
