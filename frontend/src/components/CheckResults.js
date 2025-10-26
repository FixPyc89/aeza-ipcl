// src/components/CheckResults.js
import React from 'react';
import './CheckResults.css';

const CheckResults = ({ checks, currentCheck, onCheckSelect }) => {
  const displayCheck = currentCheck || (checks.length > 0 ? checks[0] : null);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return '✅';
      case 'running': return '🔄';
      case 'failed': return '❌';
      case 'pending': return '⏳';
      default: return '📊';
    }
  };

  const renderCheckResult = (check) => {
    if (!check || !check.results) {
      return (
        <div className="no-results">
          <p>Результаты проверки появятся здесь</p>
        </div>
      );
    }

    return (
      <div className="check-result">
        <div className="result-header">
          <span className="target">{check.target}</span>
          <span className={`status ${check.status}`}>
            {getStatusIcon(check.status)}
          </span>
        </div>
        
        <div className="result-details">
          {Object.entries(check.results).map(([agentId, result]) => (
            <div key={agentId} className="agent-result">
              <div className="agent-name">Агент: {agentId}</div>
              <div className="result-data">
                {result.http && (
                  <div>HTTP: {result.http.status} - {result.http.responseTime}ms</div>
                )}
                {result.ping && (
                  <div>PING: {result.ping.time}ms</div>
                )}
                {result.dns && (
                  <div>DNS: {JSON.stringify(result.dns.records)}</div>
                )}
                {result.tcp && (
                  <div>TCP: {result.tcp.success ? 'Успешно' : 'Неудача'}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="check-results">
      <div className="results-list">
        {checks.slice(0, 5).map(check => (
          <div 
            key={check.id}
            className={`result-item ${currentCheck?.id === check.id ? 'active' : ''}`}
            onClick={() => onCheckSelect(check)}
          >
            <span className="result-target">{check.target}</span>
            <span className="result-status">{getStatusIcon(check.status)}</span>
          </div>
        ))}
      </div>
      
      <div className="current-result">
        {renderCheckResult(displayCheck)}
      </div>
    </div>
  );
};

export default CheckResults;