"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { SEVERITY_META, type ReportItem } from "@/lib/api";

export function InteractiveMap({
  reports = [],
  center = [12.9716, 77.5946],
  zoom = 12,
  draggablePin,
  onPinMove,
  onSelectReport,
  heightClass = "h-[460px]",
}: {
  reports?: ReportItem[];
  center?: [number, number];
  zoom?: number;
  draggablePin?: { lat: number; lng: number };
  onPinMove?: (lat: number, lng: number) => void;
  onSelectReport?: (report: ReportItem) => void;
  heightClass?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const leafletRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markersLayerRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const dragMarkerRef = useRef<any>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    import("leaflet").then((Lmod) => {
      if (!mounted || !containerRef.current || mapRef.current) return;
      const L = Lmod.default || Lmod;
      leafletRef.current = L;

      const map = L.map(containerRef.current, {
        center: draggablePin ? [draggablePin.lat, draggablePin.lng] : center,
        zoom,
        zoomControl: true,
      });

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      setReady(true);

      setTimeout(() => {
        map.invalidateSize();
      }, 150);
    });

    return () => {
      mounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        dragMarkerRef.current = null;
      }
    };
  }, []);

  // Update report pins and fit bounds so all city pins are visible
  useEffect(() => {
    const L = leafletRef.current;
    if (!ready || !mapRef.current || !markersLayerRef.current || !L) return;
    const layer = markersLayerRef.current;
    layer.clearLayers();

    const coords: Array<[number, number]> = [];
    reports.forEach((report) => {
      if (!Number.isFinite(report.lat) || !Number.isFinite(report.lng)) return;
      coords.push([report.lat, report.lng]);

      const meta = SEVERITY_META[report.severity] || SEVERITY_META.Medium;
      const icon = L.divIcon({
        className: "pt-map-pin-wrapper",
        html: `<div style="width:28px;height:28px;border-radius:9999px;background:linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(0,0,0,0.12) 100%), ${meta.color};border:1.5px solid rgba(255,255,255,0.92);box-shadow:0 2px 6px rgba(16,24,32,0.28);display:flex;align-items:center;justify-content:center;color:#fff;font-family:Manrope,sans-serif;font-weight:800;font-size:11px;cursor:pointer;">${meta.short}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([report.lat, report.lng], { icon });
      if (onSelectReport) {
        marker.on("click", () => onSelectReport(report));
      } else {
        marker.bindPopup(
          `<div style="font-family:Manrope,sans-serif;min-width:160px;">
            <div style="font-weight:800;font-size:13px;color:#101820;">${report.id}</div>
            <div style="font-size:12px;color:#4c5a6d;margin:2px 0 4px;">${report.address}</div>
            <div style="font-size:11px;font-weight:700;color:${meta.color};">${report.severity} severity · ${report.status}</div>
          </div>`
        );
      }
      marker.addTo(layer);
    });

    if (!draggablePin && coords.length > 1) {
      mapRef.current.fitBounds(L.latLngBounds(coords), { padding: [36, 36], maxZoom: 14 });
    } else if (!draggablePin && coords.length === 1) {
      mapRef.current.setView(coords[0], 14);
    }
  }, [ready, reports, onSelectReport, draggablePin]);

  // Update draggable pin for Report Flow
  useEffect(() => {
    const L = leafletRef.current;
    if (!ready || !mapRef.current || !draggablePin || !L) return;
    const map = mapRef.current;

    if (!dragMarkerRef.current) {
      const icon = L.divIcon({
        className: "pt-drag-pin",
        html: `<div style="width:34px;height:34px;border-radius:9999px;background:#1468d7;border:3px solid #ffffff;box-shadow:0 4px 12px rgba(20,104,215,0.45);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:14px;cursor:grab;">●</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      const marker = L.marker([draggablePin.lat, draggablePin.lng], {
        draggable: true,
        icon,
      }).addTo(map);

      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        onPinMove?.(pos.lat, pos.lng);
      });

      map.on("click", (e: { latlng: { lat: number; lng: number } }) => {
        marker.setLatLng(e.latlng);
        onPinMove?.(e.latlng.lat, e.latlng.lng);
      });

      dragMarkerRef.current = marker;
    } else {
      dragMarkerRef.current.setLatLng([draggablePin.lat, draggablePin.lng]);
      map.panTo([draggablePin.lat, draggablePin.lng]);
    }
  }, [ready, draggablePin?.lat, draggablePin?.lng]);

  return (
    <div className={`relative w-full overflow-hidden rounded-[22px] border border-white/95 bg-[#edf2ee] ${heightClass}`}>
      <div ref={containerRef} className="size-full z-0" />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#edf2ee]/80 text-[13px] font-medium text-[#4c5a6d]">
          Loading map…
        </div>
      )}
    </div>
  );
}
