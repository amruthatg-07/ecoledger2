import React, { useState } from 'react';
import PlannerMap from './PlannerMap';
import ExportButton from './ExportButton';

export default function PlannerDashboard() {
  const [selectedSighting, setSelectedSighting] = useState(null);

  const handleVerify = (id) => {
    alert(`Sighting ${id} verified! (This will fire a live PUT route to Member A's backend server database entry later.)`);
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <ExportButton />
      
      <div style={{ display: 'flex', gap: '20px' }}>
        {/* Left Side: Map Framework UI */}
        <div style={{ flex: 2 }}>
          <PlannerMap onSelectSighting={setSelectedSighting} />
        </div>

        {/* Right Side: Data Record Inspector Dashboard Panel */}
        <div style={{ flex: 1, border: '1px solid #ddd', padding: '20px', borderRadius: '8px', backgroundColor: '#f9f9f9' }}>
          <h3 style={{ marginTop: 0 }}>Sighting Inspection Panel</h3>
          {selectedSighting ? (
            <div>
              <p><strong>Species Class:</strong> {selectedSighting.species}</p>
              <p><strong>Logged By:</strong> {selectedSighting.contributor}</p>
              <p><strong>Verification State:</strong> {selectedSighting.status}</p>
              <div style={{ margin: '15px 0' }}>
                <p><strong>Multimedia Evidence Field:</strong></p>
                <img 
                  src={selectedSighting.imageBlobUrl} 
                  alt="Evidence Visual Asset" 
                  style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', borderRadius: '4px' }} 
                />
              </div>
              {selectedSighting.status === 'Pending' && (
                <button 
                  onClick={() => handleVerify(selectedSighting._id)}
                  style={{ backgroundColor: '#28a745', color: 'white', padding: '12px 15px', border: 'none', borderRadius: '4px', cursor: 'pointer', width: '100%', fontWeight: 'bold' }}
                >
                  Approve Entry & Award Points
                </button>
              )}
            </div>
          ) : (
            <p style={{ color: '#666', fontStyle: 'italic' }}>Select a coordinate marker pin on the map view layout to populate ledger entries for validation checks.</p>
          )}
        </div>
      </div>
    </div>
  );
}
