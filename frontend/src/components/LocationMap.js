// src/components/LocationMap.js
import React from 'react';
import './LocationMap.css';

const LocationMap = ({ check }) => {
  // Заглушка для карты - в реальном приложении здесь будет интеграция с картами
  const renderMap = () => {
    return (
      <div className="map-placeholder">
        <div className="map-grid">
          {Array.from({ length: 12 }).map((_, index) => (
            <div key={index} className="map-cell"></div>
          ))}
        </div>
        <div className="map-overlay">
          <div className="location-info">
            <h4>Геолокация IP</h4>
            {check ? (
              <div className="location-details">
                <p>Цель: {check.target}</p>
                <p>Страна: Определяется...</p>
                <p>Город: Определяется...</p>
                <p>Провайдер: Определяется...</p>
              </div>
            ) : (
              <p>Выберите проверку для отображения геолокации</p>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="location-map">
      {renderMap()}
    </div>
  );
};

export default LocationMap;