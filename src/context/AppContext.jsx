import React, { createContext, useContext, useState, useEffect } from 'react';

const API_BASE_URL = `http://${window.location.hostname}:3001/api`;

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    // Restore session from localStorage on initial load
    const saved = localStorage.getItem('sahil_delivery_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [users, setUsers] = useState([]);
  const [merchants, setMerchants] = useState([]);
  const [orders, setOrders] = useState([]);

  // Fetch initial data & Poll every 3 seconds for updates
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/data`);
        const data = await res.json();
        setUsers(data.users);
        setMerchants(data.merchants);
        setOrders(data.orders);
        
        // If current user is logged in, keep their session synced with latest data
        if (currentUser) {
           const updatedUser = data.users.find(u => u.id === currentUser.id);
           if (updatedUser) {
             setCurrentUser(updatedUser);
             localStorage.setItem('sahil_delivery_user', JSON.stringify(updatedUser));
           }
        }
      } catch (error) {
        console.error('Failed to sync data from local server', error);
      }
    };
    
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, [currentUser?.id]); // Re-eval if current user id changes slightly

  const addProduct = async (merchantId, product) => {
    try {
      await fetch(`${API_BASE_URL}/merchants/${merchantId}/menu`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      });
      // Will sync on next poll, but we can optimistically update if desired
    } catch(e) { console.error(e); }
  };

  const updateProduct = async (merchantId, productId, updates) => {
    try {
      await fetch(`${API_BASE_URL}/merchants/${merchantId}/menu/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
    } catch(e) { console.error(e); }
  };

  const removeProduct = async (merchantId, productId) => {
    try {
      await fetch(`${API_BASE_URL}/merchants/${merchantId}/menu/${productId}`, {
        method: 'DELETE'
      });
    } catch(e) { console.error(e); }
  };

  const placeOrder = async (merchantId, items, total, dest, paymentMethod = 'Nakit', orderNote = '', addressDirections = '') => {
    try {
      const payload = {
        customerId: currentUser?.id,
        customerPhone: currentUser?.phone || '',
        merchantId,
        merchantName: merchants.find(m => m.id === merchantId)?.name,
        items,
        total,
        paymentMethod,
        orderNote,
        addressDirections,
        status: 'pending',
        dest: dest || 'Ev - Sahil Mah.'
      };
      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const newOrder = await res.json();
      setOrders(prev => [newOrder, ...prev]); // optimistic update
      return newOrder;
    } catch(e) { console.error(e); return null; }
  };

  const updateOrderStatus = async (orderId, newStatus, courierId = null) => {
    try {
      await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, courierId })
      });
      setOrders(prev => prev.map(o => {
        if(o.id === orderId) {
          const updated = { ...o, status: newStatus };
          if(courierId) updated.courierId = courierId;
          return updated;
        }
        return o;
      }));
    } catch(e) { console.error(e); }
  };

  const updateMerchant = async (merchantId, updates) => {
    try {
      await fetch(`${API_BASE_URL}/merchants/${merchantId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
    } catch(e) { console.error(e); }
  };

  const updateUser = async (userId, updates) => {
    try {
      await fetch(`${API_BASE_URL}/users/${userId}`, {
         method: 'PATCH',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify(updates)
      });
    } catch(e) { console.error(e); }
  };

  const updateCustomerProfile = (updates) => {
    setCurrentUser(prev => {
      const next = { ...prev, ...updates };
      localStorage.setItem('sahil_delivery_user', JSON.stringify(next));
      return next;
    });
    updateUser(currentUser.id, updates);
  };

  const toggleFavorite = async (merchantId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/users/${currentUser.id}/favorites/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ merchantId })
      });
      const data = await res.json();
      if (data.success) {
        setCurrentUser(prev => {
          const next = { ...prev, favorites: data.favorites };
          localStorage.setItem('sahil_delivery_user', JSON.stringify(next));
          return next;
        });
      }
    } catch(e) { console.error(e); }
  };

  const deleteUser = async (userId) => {
    try {
      await fetch(`${API_BASE_URL}/users/${userId}`, { method: 'DELETE' });
      setUsers(prev => prev.filter(u => u.id !== userId));
    } catch(e) { console.error(e); }
  };

  const deleteMerchant = async (merchantId) => {
    try {
      await fetch(`${API_BASE_URL}/merchants/${merchantId}`, { method: 'DELETE' });
      setMerchants(prev => prev.filter(m => m.id !== merchantId));
    } catch(e) { console.error(e); }
  };

  const deleteOrder = async (orderId) => {
    try {
      await fetch(`${API_BASE_URL}/orders/${orderId}`, { method: 'DELETE' });
      setOrders(prev => prev.filter(o => o.id !== orderId));
    } catch(e) { console.error(e); }
  };

  const login = (credential, password, expectedRole) => {
    // Remove all whitespace (including spaces inserted by mobile autocorrect) and lowercase
    const normalizedCred = credential.replace(/\s+/g, '').toLowerCase();
    
    const user = users.find(u => 
      u.id.toLowerCase() === normalizedCred || 
      (u.email && u.email.toLowerCase() === normalizedCred) || 
      (u.phone && u.phone === normalizedCred)
    );

    if (user) {
      if (expectedRole && user.role !== expectedRole) {
        const trRole = user.role === 'customer' ? 'müşteri' : user.role === 'merchant' ? 'bayi' : user.role === 'courier' ? 'kurye' : 'yönetici';
        return { success: false, message: `Bu hesaba sadece ${trRole.toUpperCase()} girişinden ulaşılabilir.` };
      }

      // 2FA Checks
      if (user.is2FAEnabled) {
        const currentDevice = navigator.userAgent;
        const now = Date.now();
        const twoDaysMs = 2 * 24 * 60 * 60 * 1000;
        
        const isDeviceSame = user.last2FADevice === currentDevice;
        const isTimeValid = user.last2FALoginDate && (now - user.last2FALoginDate) < twoDaysMs;

        if (!isDeviceSame || !isTimeValid) {
          // Force OTP validation
          return { success: true, requires2FA: true, userPending: user };
        }
      }

      setCurrentUser(user);
      localStorage.setItem('sahil_delivery_user', JSON.stringify(user));
      return { success: true, role: user.role };
    } else {
      return { success: false, message: 'Kullanıcı bulunamadı. Bağlantı veya bilgilerinizi kontrol edin.' };
    }
  };

  const confirm2FALogin = (userPending) => {
    // Commit the login and update TTL/Device
    setCurrentUser(userPending);
    localStorage.setItem('sahil_delivery_user', JSON.stringify(userPending));
    const updates = { last2FALoginDate: Date.now(), last2FADevice: navigator.userAgent };
    updateUser(userPending.id, updates);
    return { success: true, role: userPending.role };
  };
  
  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('sahil_delivery_user');
  };

  const addUser = async (newUser) => {
    try {
      const res = await fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });
      const data = await res.json();
      if(data.success) {
        setUsers(prev => [...prev, data.user]);
      }
    } catch(e) { console.error(e); }
  };

  const rateOrder = async (orderId, merchantRating, courierRating) => {
    try {
      await fetch(`${API_BASE_URL}/orders/${orderId}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ merchantRating, courierRating })
      });
      // Will sync on next poll
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, isRated: true, merchantRating, courierRating } : o));
    } catch(e) { console.error(e); }
  };

  return (
    <AppContext.Provider value={{
      currentUser, login, confirm2FALogin, logout, updateCustomerProfile, toggleFavorite,
      users, addUser, updateUser, deleteUser, setUsers,
      merchants, setMerchants, addProduct, updateProduct, removeProduct, updateMerchant, deleteMerchant,
      orders, placeOrder, updateOrderStatus, rateOrder, setOrders, deleteOrder
    }}>
      {children}
    </AppContext.Provider>
  );
};
