import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import type { GeoBounds, MangaStore } from '../../types/store';
import { applyLeafletDefaultIcon } from '../../leafletIconFix';

applyLeafletDefaultIcon();

interface MapViewProps {
  stores: MangaStore[];
  bbox: GeoBounds | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

function FitBounds({ bbox, stores }: { bbox: GeoBounds | null; stores: MangaStore[] }) {
  const map = useMap();

  useEffect(() => {
    if (stores.length > 0) {
      const lats = stores.map((s) => s.lat);
      const lons = stores.map((s) => s.lon);
      map.fitBounds(
        [
          [Math.min(...lats), Math.min(...lons)],
          [Math.max(...lats), Math.max(...lons)],
        ],
        { padding: [40, 40], maxZoom: 14 },
      );
      return;
    }
    if (bbox) {
      map.fitBounds(
        [
          [bbox.south, bbox.west],
          [bbox.north, bbox.east],
        ],
        { padding: [24, 24] },
      );
    }
  }, [bbox, stores, map]);

  return null;
}

function FlyToSelected({ stores, selectedId }: { stores: MangaStore[]; selectedId: string | null }) {
  const map = useMap();

  useEffect(() => {
    if (!selectedId) return;
    const store = stores.find((s) => s.id === selectedId);
    if (!store) return;
    map.flyTo([store.lat, store.lon], Math.max(map.getZoom(), 14), { duration: 0.6 });
  }, [selectedId, stores, map]);

  return null;
}

export function MapView({ stores, bbox, selectedId, onSelect }: MapViewProps) {
  const center: [number, number] = bbox
    ? [(bbox.south + bbox.north) / 2, (bbox.west + bbox.east) / 2]
    : [39.8283, -98.5795];

  return (
    <div
      className="h-72 w-full overflow-hidden rounded-lg border border-line shadow-sm sm:h-full sm:min-h-[28rem]"
      role="region"
      aria-label="Map of manga-related stores"
    >
      <MapContainer center={center} zoom={4} scrollWheelZoom className="h-full w-full" attributionControl>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds bbox={bbox} stores={stores} />
        <FlyToSelected stores={stores} selectedId={selectedId} />
        {stores.map((store) => (
          <Marker
            key={store.id}
            position={[store.lat, store.lon]}
            eventHandlers={{
              click: () => onSelect(store.id),
            }}
            opacity={selectedId && selectedId !== store.id ? 0.55 : 1}
          >
            <Popup>
              <strong>{store.name}</strong>
              {store.address ? <div>{store.address}</div> : null}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
