// src/context/CheckContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';
import { checkAPI, websocketService } from '../services/api';

const CheckContext = createContext();

export const useCheck = () => {
  const context = useContext(CheckContext);
  if (!context) {
    throw new Error('useCheck must be used within CheckProvider');
  }
  return context;
};

export const CheckProvider = ({ children }) => {
  const [checks, setChecks] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const socket = websocketService.connect((message) => {
      if (message.type === 'check_update') {
        setChecks(prev => prev.map(check => 
          check.id === message.checkId ? { ...check, ...message.data } : check
        ));
      }
      if (message.type === 'agent_update') {
        setAgents(prev => prev.map(agent =>
          agent.id === message.agentId ? { ...agent, ...message.data } : agent
        ));
      }
    });

    return () => websocketService.disconnect(socket);
  }, []);

  const createCheck = async (checkData) => {
    setLoading(true);
    try {
      const response = await checkAPI.createCheck(checkData);
      setChecks(prev => [response, ...prev.slice(0, 9)]);
      return response;
    } catch (error) {
      console.error('Error creating check:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getCheckDetails = async (checkId) => {
    return await checkAPI.getCheckDetails(checkId);
  };

  const fetchAgents = async () => {
    const agentsData = await checkAPI.getAgents();
    setAgents(agentsData);
  };

  const value = {
    checks,
    agents,
    loading,
    createCheck,
    getCheckDetails,
    fetchAgents
  };

  return (
    <CheckContext.Provider value={value}>
      {children}
    </CheckContext.Provider>
  );
};