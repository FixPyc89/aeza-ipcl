// src/components/Agents.js
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCheck } from '../context/CheckContext';
import './Agents.css';

const Agents = () => {
  const { agents, fetchAgents } = useCheck();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    
    const loadAgents = async () => {
      try {
        setLoading(true);
        setError(null);
        await fetchAgents();
      } catch (err) {
        if (mounted) {
          console.error('Ошибка загрузки агентов:', err);
          setError('Не удалось загрузить данные агентов');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadAgents();

    // Обновляем агентов каждые 30 секунд
    const interval = setInterval(loadAgents, 30000);
    
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [fetchAgents]);

  const getStatusInfo = (agent) => {
    const isOnline = agent.status === 'online';
    const lastSeen = agent.lastHeartbeat 
      ? new Date(agent.lastHeartbeat).toLocaleString('ru-RU')
      : 'Никогда';
    
    return {
      isOnline,
      badge: isOnline ? '🟢 Online' : '🔴 Offline',
      lastSeen,
      color: isOnline ? '#28a745' : '#dc3545'
    };
  };

  const getPerformanceRating = (agent) => {
    const latency = agent.latency || 999;
    const availability = agent.availability || 0;
    
    if (latency < 50 && availability > 99) return 'A+';
    if (latency < 100 && availability > 95) return 'A';
    if (latency < 200 && availability > 90) return 'B';
    if (latency < 500 && availability > 80) return 'C';
    return 'D';
  };

  const getPerformanceColor = (rating) => {
    switch (rating) {
      case 'A+': return '#28a745';
      case 'A': return '#20c997';
      case 'B': return '#ffc107';
      case 'C': return '#fd7e14';
      case 'D': return '#dc3545';
      default: return '#6c757d';
    }
  };

  if (loading) {
    return (
      <div className="agents-loading">
        <div className="loading-spinner"></div>
        <p>Загрузка данных агентов...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="agents-error">
        <h2>Ошибка загрузки</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()} className="retry-button">
          Попробовать снова
        </button>
        <Link to="/" className="back-link">← Назад к главной</Link>
      </div>
    );
  }

  return (
    <div className="agents-page">
      <div className="page-header">
        <Link to="/" className="back-link">← Назад к главной</Link>
        <h2>Управление агентами</h2>
        <div className="agents-stats">
          <span>Всего агентов: {agents.length}</span>
          <span>Онлайн: {agents.filter(a => a.status === 'online').length}</span>
        </div>
      </div>

      {agents.length === 0 ? (
        <div className="no-agents">
          <h3>Агенты не найдены</h3>
          <p>Нет зарегистрированных агентов проверки</p>
          <div className="setup-instructions">
            <h4>Как добавить агент:</h4>
            <ol>
              <li>Установите агент на сервер</li>
              <li>Зарегистрируйте его с помощью API ключа</li>
              <li>Агент автоматически появится в списке</li>
            </ol>
          </div>
        </div>
      ) : (
        <div className="agents-grid">
          {agents.map(agent => {
            const statusInfo = getStatusInfo(agent);
            const performanceRating = getPerformanceRating(agent);
            const performanceColor = getPerformanceColor(performanceRating);

            return (
              <div key={agent.id} className="agent-card">
                <div className="agent-card-header">
                  <h3>{agent.name || `Агент ${agent.id.slice(0, 8)}`}</h3>
                  <div className="agent-actions">
                    <span 
                      className="performance-rating"
                      style={{ backgroundColor: performanceColor }}
                    >
                      {performanceRating}
                    </span>
                  </div>
                </div>

                <div className="agent-info">
                  <div className="info-row">
                    <span className="label">Статус:</span>
                    <span 
                      className="status-badge"
                      style={{ color: statusInfo.color }}
                    >
                      {statusInfo.badge}
                    </span>
                  </div>

                  <div className="info-row">
                    <span className="label">ID:</span>
                    <span className="value">{agent.id}</span>
                  </div>

                  {agent.region && (
                    <div className="info-row">
                      <span className="label">Регион:</span>
                      <span className="value">{agent.region}</span>
                    </div>
                  )}

                  {agent.ip && (
                    <div className="info-row">
                      <span className="label">IP адрес:</span>
                      <span className="value">{agent.ip}</span>
                    </div>
                  )}

                  <div className="info-row">
                    <span className="label">Задержка:</span>
                    <span className="value">
                      {agent.latency ? `${agent.latency}ms` : 'N/A'}
                    </span>
                  </div>

                  <div className="info-row">
                    <span className="label">Проверок сегодня:</span>
                    <span className="value">{agent.checksToday || 0}</span>
                  </div>

                  <div className="info-row">
                    <span className="label">Доступность:</span>
                    <span className="value">
                      {agent.availability ? `${agent.availability}%` : 'N/A'}
                    </span>
                  </div>

                  <div className="info-row">
                    <span className="label">Версия:</span>
                    <span className="value">{agent.version || '1.0.0'}</span>
                  </div>

                  <div className="info-row">
                    <span className="label">Последний heartbeat:</span>
                    <span className="value">{statusInfo.lastSeen}</span>
                  </div>

                  {agent.tags && agent.tags.length > 0 && (
                    <div className="info-row">
                      <span className="label">Теги:</span>
                      <div className="tags">
                        {agent.tags.map(tag => (
                          <span key={tag} className="tag">{tag}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="agent-card-footer">
                  <button 
                    className="action-btn primary"
                    disabled={!statusInfo.isOnline}
                  >
                    Запустить проверку
                  </button>
                  <button className="action-btn secondary">
                    Подробности
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="agents-help">
        <h4>Информация о агентах</h4>
        <p>
          Агенты - это распределенные серверы, которые выполняют проверки доступности. 
          Каждый агент работает независимо и отправляет результаты на основной сервер.
        </p>
        <div className="performance-guide">
          <strong>Рейтинг производительности:</strong>
          <ul>
            <li><span style={{color: '#28a745'}}>A+</span> - Отлично (&lt;50ms, &gt;99%)</li>
            <li><span style={{color: '#20c997'}}>A</span> - Хорошо (&lt;100ms, &gt;95%)</li>
            <li><span style={{color: '#ffc107'}}>B</span> - Удовлетворительно (&lt;200ms, &gt;90%)</li>
            <li><span style={{color: '#fd7e14'}}>C</span> - Плохо (&lt;500ms, &gt;80%)</li>
            <li><span style={{color: '#dc3545'}}>D</span> - Очень плохо</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Agents;