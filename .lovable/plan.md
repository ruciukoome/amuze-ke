

## Add Leaflet Map to Contact Page with Marketing Portal Management

### What We're Building

A dynamic, interactive map on the Contact page showing all areas where Amuse Kenya operates. Marketing team members can add/edit/remove locations from their portal. Clicking a map marker opens Google Maps for that location.

### Database

**New table: `service_locations`**

| Column | Type | Notes |
|--------|------|-------|
| id | uuid (PK) | Auto-generated |
| name | text | Location name (e.g. "Karura Forest") |
| description | text | Short description |
| latitude | double precision | Coordinate |
| longitude | double precision | Coordinate |
| is_active | boolean | Toggle visibility |
| created_at | timestamptz | Default now() |
| updated_at | timestamptz | Default now() |

RLS: Public read for active locations, authenticated write for marketing users.

### Frontend Changes

**1. Install `react-leaflet` and `leaflet`**
- `npm install react-leaflet leaflet`
- `npm install -D @types/leaflet`

**2. New component: `src/components/ServiceLocationsMap.tsx`**
- Fetches active locations from `service_locations` table
- Renders a Leaflet `MapContainer` with `TileLayer` (OpenStreetMap)
- Adds a `Marker` + `Popup` for each location
- Popup includes name, description, and a "Open in Google Maps" link (`https://www.google.com/maps?q=lat,lng`)
- Centers map on Kenya (~-1.28, 36.82) with appropriate zoom
- Includes a `<noscript>` text fallback listing all locations for SEO
- Adds JSON-LD structured data (`Place` schema) for each location

**3. Update `src/pages/Contact.tsx`**
- Import and render `ServiceLocationsMap` below `<ContactForm />`
- Add a heading section: "Our Service Areas"

**4. New component: `src/components/portals/marketing/ServiceLocationsManager.tsx`**
- CRUD interface for service locations (add, edit, delete, toggle active)
- Form fields: name, description, latitude, longitude, is_active toggle
- Table/card list of existing locations
- Uses existing UI components (Card, Input, Button, Switch, Dialog)

**5. Update `src/components/portals/MarketingPortal.tsx`**
- Add `case 'service-locations'` routing to `ServiceLocationsManager`

**6. Update `src/components/PortalSidebar.tsx`**
- Add `{ id: 'service-locations', label: 'Service Areas', icon: MapPin }` to the marketing role tabs

**7. Leaflet CSS**
- Import Leaflet CSS in the map component or `index.css`

### SEO Optimizations
- JSON-LD `Place` structured data for each location
- Semantic HTML with `<section>`, `<h2>`, descriptive text
- `<noscript>` fallback with a plain-text list of all service areas and links
- Alt text and ARIA labels on the map container

