import { useEffect } from 'react';
import L from 'leaflet';
import { ImageOverlay, MapContainer, useMap } from 'react-leaflet';
import mapImage from '../../assets/gateway-map.webp';
import { MAP_SIZE } from '../../lib/zones';

const BOUNDS = [[0, 0], [MAP_SIZE, MAP_SIZE]];

/** Leaflet doesn't notice its container resizing (e.g. when the edit panel opens). */
function AutoResize() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

/** Self-hosted, pan/zoom Gateway map. Children are drawn on top. */
export default function BaseMap({ className = '', children }) {
  return (
    <MapContainer crs={L.CRS.Simple} bounds={BOUNDS} maxBounds={[[-200, -200], [1200, 1200]]}
      minZoom={-2} maxZoom={2} zoomSnap={0.25} attributionControl={false}
      className={`h-[70vh] min-h-96 w-full rounded-2xl border border-line ${className}`}>
      <ImageOverlay url={mapImage} bounds={BOUNDS} alt="The Isle Gateway map" />
      <AutoResize />
      {children}
    </MapContainer>
  );
}
