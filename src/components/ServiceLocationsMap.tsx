import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ExternalLink } from 'lucide-react';

// Fix default marker icon issue with webpack/vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface ServiceLocation {
  id: string;
  name: string;
  description: string | null;
  latitude: number;
  longitude: number;
}

const ServiceLocationsMap: React.FC = () => {
  const { data: locations = [], isLoading } = useQuery({
    queryKey: ['service-locations-public'],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('service_locations')
        .select('id, name, description, latitude, longitude')
        .eq('is_active', true)
        .order('name');
      if (error) throw error;
      return (data ?? []) as ServiceLocation[];
    },
  });

  if (isLoading) {
    return (
      <section aria-label="Service areas map" className="mt-12">
        <h2 className="text-3xl font-bold text-forest-800 text-center mb-6">Our Service Areas</h2>
        <div className="h-[400px] rounded-xl bg-muted animate-pulse" />
      </section>
    );
  }

  if (locations.length === 0) return null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: locations.map((loc, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Place',
        name: loc.name,
        description: loc.description || undefined,
        geo: {
          '@type': 'GeoCoordinates',
          latitude: loc.latitude,
          longitude: loc.longitude,
        },
      },
    })),
  };

  return (
    <section aria-label="Service areas map" className="mt-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h2 className="text-3xl font-bold text-forest-800 text-center mb-2">Our Service Areas</h2>
      <p className="text-center text-forest-600 mb-6">
        Click on any marker to learn more and get directions via Google Maps.
      </p>
      <div className="rounded-xl overflow-hidden shadow-lg border border-border" style={{ height: 400 }}>
        <MapContainer
          center={[-1.28, 36.82]}
          zoom={10}
          scrollWheelZoom={false}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {locations.map((loc) => (
            <Marker key={loc.id} position={[loc.latitude, loc.longitude]}>
              <Popup>
                <div className="text-sm">
                  <strong className="block mb-1">{loc.name}</strong>
                  {loc.description && <p className="mb-2 text-muted-foreground">{loc.description}</p>}
                  <a
                    href={`https://www.google.com/maps?q=${loc.latitude},${loc.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-forest-600 hover:text-forest-700 font-medium"
                  >
                    Open in Google Maps <ExternalLink size={14} />
                  </a>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      <noscript>
        <div>
          <h3>Our Service Areas</h3>
          <ul>
            {locations.map((loc) => (
              <li key={loc.id}>
                <a href={`https://www.google.com/maps?q=${loc.latitude},${loc.longitude}`}>
                  {loc.name}{loc.description ? ` — ${loc.description}` : ''}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </noscript>
    </section>
  );
};

export default ServiceLocationsMap;
