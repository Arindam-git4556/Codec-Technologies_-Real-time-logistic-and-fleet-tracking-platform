import React, { useState } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';

const containerStyle = {
  width: '100%',
  height: '100%'
};

function LiveTracking({ vehicles }) {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    // IMPORTANT: Provide your genuine Google Maps API key here
    googleMapsApiKey: "" 
  });

  const center = {
    lat: 34.0522,
    lng: -118.2437
  };

  const [activeMarker, setActiveMarker] = useState(null);

  const handleActiveMarker = (marker) => {
    if (marker === activeMarker) {
      return;
    }
    setActiveMarker(marker);
  };

  return (
    <div className="dashboard-view" style={{ minHeight: '100%' }}>
      <div className="map-container-wrapper">
        {isLoaded ? (
          <GoogleMap
            mapContainerStyle={containerStyle}
            center={center}
            zoom={10}
            options={{
              styles: [
                { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
                { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
                { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
                {
                  featureType: "administrative.locality",
                  elementType: "labels.text.fill",
                  stylers: [{ color: "#d59563" }],
                },
                {
                  featureType: "poi",
                  elementType: "labels.text.fill",
                  stylers: [{ color: "#d59563" }],
                },
                {
                  featureType: "poi.park",
                  elementType: "geometry",
                  stylers: [{ color: "#263c3f" }],
                },
                {
                  featureType: "poi.park",
                  elementType: "labels.text.fill",
                  stylers: [{ color: "#6b9a76" }],
                },
                {
                  featureType: "road",
                  elementType: "geometry",
                  stylers: [{ color: "#38414e" }],
                },
                {
                  featureType: "road",
                  elementType: "geometry.stroke",
                  stylers: [{ color: "#212a37" }],
                },
                {
                  featureType: "road",
                  elementType: "labels.text.fill",
                  stylers: [{ color: "#9ca5b3" }],
                },
                {
                  featureType: "road.highway",
                  elementType: "geometry",
                  stylers: [{ color: "#746855" }],
                },
                {
                  featureType: "road.highway",
                  elementType: "geometry.stroke",
                  stylers: [{ color: "#1f2835" }],
                },
                {
                  featureType: "road.highway",
                  elementType: "labels.text.fill",
                  stylers: [{ color: "#f3d19c" }],
                },
                {
                  featureType: "water",
                  elementType: "geometry",
                  stylers: [{ color: "#17263c" }],
                },
                {
                  featureType: "water",
                  elementType: "labels.text.fill",
                  stylers: [{ color: "#515c6d" }],
                },
                {
                  featureType: "water",
                  elementType: "labels.text.stroke",
                  stylers: [{ color: "#17263c" }],
                },
              ],
              disableDefaultUI: true,
              zoomControl: true,
            }}
          >
            {vehicles.map((v) => (
              <Marker
                key={v.id}
                position={{ lat: v.location.lat, lng: v.location.lng }}
                onClick={() => handleActiveMarker(v.id)}
                icon={{
                  url: v.status === 'In Transit' 
                  ? 'data:image/svg+xml;utf-8,' + encodeURIComponent(`<svg width="24" height="24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="#60a5fa" stroke="#ffffff" stroke-width="2"/></svg>`)
                  : 'data:image/svg+xml;utf-8,' + encodeURIComponent(`<svg width="24" height="24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="#fbbf24" stroke="#ffffff" stroke-width="2"/></svg>`),
                  scaledSize: window.google ? new window.google.maps.Size(24, 24) : null,
                  anchor: window.google ? new window.google.maps.Point(12, 12) : null
                }}
              >
                {activeMarker === v.id ? (
                  <InfoWindow onCloseClick={() => setActiveMarker(null)}>
                    <div style={{ color: "black", padding: "4px" }}>
                      <h3 style={{ margin: "0 0 8px 0", fontSize: "16px", color: "#2563eb", borderBottom: "1px solid #e5e7eb", paddingBottom: "4px" }}>{v.name}</h3>
                      <p style={{ margin: "4px 0", fontSize: "13px" }}><strong>Status:</strong> {v.status}</p>
                      <p style={{ margin: "4px 0", fontSize: "13px" }}><strong>Speed:</strong> {v.speed} mph</p>
                      <p style={{ margin: "4px 0", fontSize: "13px" }}><strong>Battery:</strong> {v.battery}%</p>
                    </div>
                  </InfoWindow>
                ) : null}
              </Marker>
            ))}
          </GoogleMap>
        ) : (
          <div className="loading-container"><div className="spinner"></div><p>Loading Google Map...</p></div>
        )}
      </div>

      <div className="glass-panel" style={{ padding: '24px', marginTop: '16px' }}>
         <h2 style={{ marginBottom: '16px', fontSize: '18px' }}>Tracking Insights</h2>
         <div style={{ display: 'flex', gap: '24px', color: 'var(--text-secondary)' }}>
           <div><strong style={{ color: 'var(--text-primary)' }}>{vehicles.filter(v => v.status === 'In Transit').length}</strong> Vehicles in motion</div>
           <div><strong style={{ color: 'var(--text-primary)' }}>{vehicles.filter(v => v.status !== 'In Transit').length}</strong> Vehicles idle</div>
         </div>
         <p style={{ marginTop: '16px', fontSize: '14px', color: 'var(--warning-color)' }}>
            <strong>Note:</strong> You must insert your own Google Maps API Key in <code>src/pages/LiveTracking.jsx</code> for it to render correctly.
         </p>
      </div>
    </div>
  );
}

export default LiveTracking;
