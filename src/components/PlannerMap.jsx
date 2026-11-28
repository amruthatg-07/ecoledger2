import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import mockSightings from './mockSightings.json';

export default function PlannerMap({ onSelectSighting }) {
  const defaultCenter = [12.9716, 77.5946]; 

  return (
    <div style={{ height: "65vh", width: "100%", borderRadius: '8px', overflow: 'hidden' }}>
      <MapContainer center={defaultCenter} zoom={12} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {mockSightings.map((sighting) => (
          <Marker 
            key={sighting._id} 
            position={[sighting.location.lat, sighting.location.lng]}
            eventHandlers={{
              click: () => onSelectSighting(sighting),
            }}
          >
            <Popup>
              <strong>{sighting.species}</strong> <br />
              Status: {sighting.status}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
