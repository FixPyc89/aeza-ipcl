// src/components/CheckForm.js
import React, { useState } from 'react';
import { useCheck } from '../context/CheckContext';
import './CheckForm.css';

const CheckForm = ({ onCheckCreated }) => {
  const { createCheck, loading } = useCheck();
  const [formData, setFormData] = useState({
    target: '',
    checkTypes: {
      http: false,
      ping: false,
      tcp: false,
      dns: false,
      traceroute: false
    },
    dnsType: 'A',
    port: 80
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.target) {
      alert('Введите цель для проверки');
      return;
    }

    const selectedTypes = Object.keys(formData.checkTypes)
      .filter(type => formData.checkTypes[type]);

    if (selectedTypes.length === 0) {
      alert('Выберите хотя бы один тип проверки');
      return;
    }

    try {
      const result = await createCheck({
        target: formData.target,
        types: selectedTypes,
        dnsType: formData.dnsType,
        port: formData.port
      });
      
      onCheckCreated(result);
      setFormData(prev => ({ ...prev, target: '' }));
    } catch (error) {
      console.error('Ошибка создания проверки:', error);
    }
  };

  const handleCheckTypeChange = (type) => {
    setFormData(prev => ({
      ...prev,
      checkTypes: {
        ...prev.checkTypes,
        [type]: !prev.checkTypes[type]
      }
    }));
  };

  return (
    <div className="check-form">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <input
            type="text"
            value={formData.target}
            onChange={(e) => setFormData(prev => ({ ...prev, target: e.target.value }))}
            placeholder="Введите URL, IP или хост"
            className="target-input"
          />
        </div>

        <div className="check-types-grid">
          <label className="check-type-item">
            <input
              type="checkbox"
              checked={formData.checkTypes.http}
              onChange={() => handleCheckTypeChange('http')}
            />
            <span>HTTP</span>
          </label>
          
          <label className="check-type-item">
            <input
              type="checkbox"
              checked={formData.checkTypes.ping}
              onChange={() => handleCheckTypeChange('ping')}
            />
            <span>PING</span>
          </label>
          
          <label className="check-type-item">
            <input
              type="checkbox"
              checked={formData.checkTypes.tcp}
              onChange={() => handleCheckTypeChange('tcp')}
            />
            <span>TCP</span>
          </label>
          
          <label className="check-type-item">
            <input
              type="checkbox"
              checked={formData.checkTypes.dns}
              onChange={() => handleCheckTypeChange('dns')}
            />
            <span>DNS</span>
          </label>
          
          <label className="check-type-item">
            <input
              type="checkbox"
              checked={formData.checkTypes.traceroute}
              onChange={() => handleCheckTypeChange('traceroute')}
            />
            <span>TRACE</span>
          </label>
        </div>

        <div className="form-options">
          {formData.checkTypes.dns && (
            <div className="option-group">
              <label>DNS тип:</label>
              <select
                value={formData.dnsType}
                onChange={(e) => setFormData(prev => ({ ...prev, dnsType: e.target.value }))}
              >
                <option value="A">A</option>
                <option value="AAAA">AAAA</option>
                <option value="MX">MX</option>
                <option value="NS">NS</option>
                <option value="TXT">TXT</option>
              </select>
            </div>
          )}

          {(formData.checkTypes.tcp || formData.checkTypes.http) && (
            <div className="option-group">
              <label>Порт:</label>
              <input
                type="number"
                value={formData.port}
                onChange={(e) => setFormData(prev => ({ ...prev, port: parseInt(e.target.value) || 80 }))}
                min="1"
                max="65535"
              />
            </div>
          )}
        </div>

        <button type="submit" disabled={loading} className="submit-button">
          {loading ? 'Запуск проверки...' : 'Запустить проверку'}
        </button>
      </form>
    </div>
  );
};

export default CheckForm;