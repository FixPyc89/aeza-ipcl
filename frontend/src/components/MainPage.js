// src/components/MainPage.js
import React, { useState } from 'react';
import { useCheck } from '../context/CheckContext';
import CheckForm from './CheckForm';
import CheckResults from './CheckResults';
import LocationMap from './LocationMap';
import './MainPage.css';

const MainPage = () => {
  const { checks } = useCheck();
  const [currentCheck, setCurrentCheck] = useState(null);

  return (
    <div className="main-page">
      <div className="page-header">
  <div className="page-logo">
    <img src="/public/logo.png" alt="IP Check List" className="main-logo" />
    <h2>IP Check List</h2>
  </div>
  <p className="subtitle">
    это онлайн сервис для проверки доступности веб-сайтов, серверов, портов и IP-адресов. 
    Он предоставляет данные о местонахождении данных и IP-адресов из нескольких баз данных 
    происхождения IP и лично.
  </p>
</div>

      <div className="content-grid">
        <div className="left-column">
          <div className="check-form-section">
            <h3>Выберите варианты проверки</h3>
            <CheckForm onCheckCreated={setCurrentCheck} />
          </div>
          
          <div className="results-section">
            <h3>Результат проверки:</h3>
            <CheckResults 
              checks={checks} 
              currentCheck={currentCheck}
              onCheckSelect={setCurrentCheck}
            />
          </div>
        </div>

        <div className="right-column">
          <div className="location-section">
            <h3>Местоположение</h3>
            <LocationMap check={currentCheck} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainPage;