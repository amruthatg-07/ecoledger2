
import React, { useEffect, useState } from 'react';
import PlannerMap from './PlannerMap';
import ExportButton from './ExportButton';
import { apiRequest } from '../api';

export default function PlannerDashboard() {
  const [selectedSighting, setSelectedSighting] = useState(null);
  const [sightings, setSightings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch sightings from the backend
  const fetchSightings = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await apiRequest('/sightings');

      setSightings(data.sightings || data);
    } catch (err) {
      setError(err.message || 'Failed to load sightings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSightings();
  }, []);

  // Verify a sighting through the backend
  const handleVerify = async (id) => {
    try {
      await apiRequest(`/sightings/${id}/verify`, {
        method: 'PUT'
      });

      alert('Sighting verified successfully!');

      await fetchSightings();
      setSelectedSighting(null);
    } catch (err) {
      alert(err.message || 'Verification failed.');
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <ExportButton />

      {loading && <p>Loading wildlife sightings...</p>}

      {error && (
        <p style={{ color: 'red' }}>
          {error}
        </p>
      )}

      <div style={{ display: 'flex', gap: '20px' }}>
        {/* Left Side: Map */}
        <div style={{ flex: 2 }}>
          <PlannerMap
            sightings={sightings}
            onSelectSighting={setSelectedSighting}
          />
        </div>

        {/* Right Side: Sighting Inspector */}
        <div style={{
          flex: 1,
          border: '1px solid #ddd',
          padding: '20px',
          borderRadius: '8px',
          backgroundColor: '#f9f9f9'
        }}>
          <h3 style={{ marginTop: 0 }}>
            Sighting Inspection Panel
          </h3>

          {selectedSighting ? (
            <div>
              <p>
                <strong>Species Class:</strong>{' '}
                {selectedSighting.species}
              </p>

              <p>
                <strong>Logged By:</strong>{' '}
                {selectedSighting.contributor?.name || 'Unknown'}
              </p>

              <p>
                <strong>Verification State:</strong>{' '}
                {selectedSighting.verificationStatus}
              </p>

              {selectedSighting.image && (
                <div style={{ margin: '15px 0' }}>
                  <p>
                    <strong>Multimedia Evidence Field:</strong>
                  </p>

                  <img
                    src={selectedSighting.image}
                    alt="Sighting evidence"
                    style={{
                      width: '100%',
                      maxHeight: '200px',
                      objectFit: 'cover',
                      borderRadius: '4px'
                    }}
                  />
                </div>
              )}

              {selectedSighting.verificationStatus === 'pending' && (
                <button
                  onClick={() => handleVerify(selectedSighting._id)}
                  style={{
                    backgroundColor: '#28a745',
                    color: 'white',
                    padding: '12px 15px',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    width: '100%',
                    fontWeight: 'bold'
                  }}
                >
                  Approve Entry & Award Points
                </button>
              )}
            </div>
          ) : (
            <p style={{ color: '#666', fontStyle: 'italic' }}>
              Select a coordinate marker pin on the map to inspect
              wildlife sightings.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
