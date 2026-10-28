import React from 'react';
import mockSightings from './mockSightings.json';

export default function ExportButton() {
  const downloadCSV = () => {
    const headers = ['ID,Species,Latitude,Longitude,Timestamp,Status\n'];
    const rows = mockSightings.map(s => 
      `${s._id},${s.species},${s.location.lat},${s.location.lng},${s.timestamp},${s.status}`
    );
    
    const blob = new Blob([headers.concat(rows.join('\n'))], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', 'regional_wildlife_ledger.csv');
    a.click();
  };

  return (
    <button 
      onClick={downloadCSV} 
      style={{ 
        backgroundColor: '#007bff', 
        color: 'white', 
        padding: '10px 16px', 
        border: 'none', 
        borderRadius: '4px', 
        cursor: 'pointer',
        fontWeight: 'bold',
        marginBottom: '15px'
      }}
    >
      📥 Export View to CSV
    </button>
  );
}
