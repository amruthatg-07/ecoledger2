
import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';

export default function PlannerMap({ sightings = [], onSelectSighting }) {
  const defaultCenter = [12.9716, 77.5946];

  // Only display sightings with valid GPS coordinates
  const validSightings = sightings.filter((sighting) =>
    Number.isFinite(sighting.location?.latitude) &&
    Number.isFinite(sighting.location?.longitude)
  );

  return (
    <div style={{
      height: '65vh',
      width: '100%',
      borderRadius: '8px',
      overflow: 'hidden'
    }}>
      <MapContainer
        center={defaultCenter}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {validSightings.map((sighting) => (
          <Marker
            key={sighting._id}
            position={[
              sighting.location.latitude,
              sighting.location.longitude
            ]}
            eventHandlers={{
              click: () => onSelectSighting(sighting)
            }}
          >
            <Popup>
              <strong>{sighting.species}</strong>
              <br />
              Status: {sighting.verificationStatus}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
