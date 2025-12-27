import React, { createContext, useContext, useEffect, useState } from 'react';

const OrderContext = createContext(null);

export const OrderProvider = ({ children }) => {
  const [orderType, setOrderType] = useState(() => {
    try {
      const raw = localStorage.getItem('order_type');
      return raw ? JSON.parse(raw) : null; // 'delivery' | 'pickup'
    } catch {
      return null;
    }
  });

  const [store, setStore] = useState(() => {
    try {
      const raw = localStorage.getItem('order_store');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [address, setAddress] = useState(() => {
    try {
      const raw = localStorage.getItem('order_address');
      return raw ? JSON.parse(raw) : { line1: '', suburb: '', city: '' };
    } catch {
      return { line1: '', suburb: '', city: '' };
    }
  });

  const [schedule, setSchedule] = useState(() => {
    try {
      const raw = localStorage.getItem('order_schedule');
      return raw ? JSON.parse(raw) : 'asap'; // 'asap' | 'later'
    } catch {
      return 'asap';
    }
  });

  useEffect(() => {
    try { localStorage.setItem('order_type', JSON.stringify(orderType)); } catch {}
  }, [orderType]);

  useEffect(() => {
    try { localStorage.setItem('order_store', JSON.stringify(store)); } catch {}
  }, [store]);

  useEffect(() => {
    try { localStorage.setItem('order_address', JSON.stringify(address)); } catch {}
  }, [address]);

  useEffect(() => {
    try { localStorage.setItem('order_schedule', JSON.stringify(schedule)); } catch {}
  }, [schedule]);

  const resetOrder = () => {
    setOrderType(null);
    setStore(null);
    setAddress({ line1: '', suburb: '', city: '' });
    setSchedule('asap');
  };

  const value = {
    orderType,
    setOrderType,
    store,
    setStore,
    address,
    setAddress,
    schedule,
    setSchedule,
    resetOrder,
  };

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
};

export const useOrder = () => {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrder must be used within an OrderProvider');
  return ctx;
};