// src/components/CheckDetails.js
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCheck } from '../context/CheckContext';
import './CheckDetails.css';

const CheckDetails = () => {
  const { id } = useParams();
  const { getCheckDetails } = useCheck();
  const [check, setCheck] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    
    const loadCheckDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        const checkData = await getCheckDetails(id);
        if (mounted) {
          setCheck(checkData);
        }
      } catch (err) {
        if (mounted) {
          console.error('Ошибка загрузки деталей проверки:', err);
          setError('Не удалось загрузить данные проверки');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadCheckDetails();
    
    return () => {
      mounted = false;
    };
  }, [id, getCheckDetails]);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return '✅';
      case 'running': return '🔄';
      case 'failed': return '❌';
      case 'pending': return '⏳';
      default: return '📊';
    }
  };

  const renderAgentResults = () => {
    if (!check.results || Object.keys(check.results).length === 0) {
      return (
        <div className="no-agent-results">
          <p>Результаты от агентов пока не получены</p>
          <p>Статус: {check.status}</p>
        </div>
      );
    }

    return Object.entries(check.results).map(([agentId, result]) => (
      <div key={agentId} className="agent-result-card">
        <div className="agent-header">
          <h4>Агент: {agentId}</h4>
          <span className="agent-status">🟢 Online</span>
        </div>
        
        <div className="result-details">
          {result.http && (
            <div className="result-item">
              <span className="result-type">HTTP</span>
              <div className="result-data">
                <div>Статус: {result.http.status}</div>
                <div>Время ответа: {result.http.responseTime}ms</div>
                {result.http.headers && (
                  <div>Заголовки: {JSON.stringify(result.http.headers)}</div>
                )}
              </div>
            </div>
          )}

          {result.ping && (
            <div className="result-item">
              <span className="result-type">PING</span>
              <div className="result-data">
                <div>Время: {result.ping.time}ms</div>
                <div>Пакеты: {result.ping.packetLoss || 0}% потерь</div>
                <div>TTL: {result.ping.ttl || 'N/A'}</div>
              </div>
            </div>
          )}

          {result.tcp && (
            <div className="result-item">
              <span className="result-type">TCP</span>
              <div className="result-data">
                <div>Порт: {result.tcp.port}</div>
                <div>Статус: {result.tcp.success ? '✅ Успешно' : '❌ Неудача'}</div>
                <div>Время подключения: {result.tcp.connectTime}ms</div>
              </div>
            </div>
          )}

          {result.dns && (
            <div className="result-item">
              <span className="result-type">DNS</span>
              <div className="result-data">
                <div>Тип: {result.dns.type}</div>
                <div>Записи: {JSON.stringify(result.dns.records)}</div>
                <div>Время разрешения: {result.dns.resolveTime}ms</div>
              </div>
            </div>
          )}

          {result.traceroute && (
            <div className="result-item">
              <span className="result-type">TRACEROUTE</span>
              <div className="result-data">
                <div>Хопов: {result.traceroute.hops?.length || 0}</div>
                <div>Полное время: {result.traceroute.totalTime}ms</div>
                <div className="hops-list">
                  {result.traceroute.hops?.map((hop, index) => (
                    <div key={index} className="hop-item">
                      {index + 1}. {hop.ip} - {hop.time}ms
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    ));
  };

  if (loading) {
    return (
      <div className="check-details-loading">
        <div className="loading-spinner"></div>
        <p>Загрузка деталей проверки...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="check-details-error">
        <h2>Ошибка</h2>
        <p>{error}</p>
        <Link to="/" className="back-link">← Назад к главной</Link>
      </div>
    );
  }

  if (!check) {
    return (
      <div className="check-details-not-found">
        <h2>Проверка не найдена</h2>
        <p>Проверка с ID {id} не существует</p>
        <Link to="/" className="back-link">← Назад к главной</Link>
      </div>
    );
  }

  return (
    <div className="check-details">
      <div className="details-header">
        <Link to="/" className="back-link">← Назад к главной</Link>
        <h2>Детали проверки</h2>
        <div className="check-status-badge">
          {getStatusIcon(check.status)}
          <span>{check.status}</span>
        </div>
      </div>

      <div className="check-info-card">
        <h3>Информация о проверке</h3>
        <div className="info-grid">
          <div className="info-item">
            <label>ID проверки:</label>
            <span>{check.id}</span>
          </div>
          <div className="info-item">
            <label>Цель:</label>
            <span>{check.target}</span>
          </div>
          <div className="info-item">
            <label>Типы проверок:</label>
            <span>{check.types.join(', ')}</span>
          </div>
          <div className="info-item">
            <label>Создано:</label>
            <span>{new Date(check.createdAt).toLocaleString('ru-RU')}</span>
          </div>
          <div className="info-item">
            <label>Обновлено:</label>
            <span>{new Date(check.updatedAt).toLocaleString('ru-RU')}</span>
          </div>
          {check.completedAt && (
            <div className="info-item">
              <label>Завершено:</label>
              <span>{new Date(check.completedAt).toLocaleString('ru-RU')}</span>
            </div>
          )}
        </div>
      </div>

      <div className="agents-results-section">
        <h3>Результаты от агентов</h3>
        <div className="agents-results-grid">
          {renderAgentResults()}
        </div>
      </div>
    </div>
  );
};

export default CheckDetails;