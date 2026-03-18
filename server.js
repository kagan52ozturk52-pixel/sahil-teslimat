import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// In-memory data store
let users = [
  { id: 'c1', role: 'customer', name: 'Örnek Müşteri', address: 'Ev - Sahil Mah.', phone: '05551112233', email: 'musteri@test.com', favorites: ['m1'] },
  { id: 'cour1', role: 'courier', name: 'Ahmet T.', deliveries: 12, rating: 4.5, ratingCount: 2, isOnline: false, phone: '05554445566', email: 'ahmet@kurye.com' },
  { id: 'admin1', role: 'admin', name: 'Sistem Yöneticisi', phone: '05559990000', email: 'admin@sahil.com' },
  { id: 'm1', role: 'merchant', name: 'Sahil Büfe', phone: '05557778899', email: 'sahil@bufe.com' }
];

let merchants = [
  { 
    id: 'm1', name: 'Sahil Büfe', category: 'yemek', rating: 4.8, ratingCount: 15, time: '15-25 dk', tags: ['Tost', 'Kumru'], image: '#0b9689', address: 'Sahil Mah. Sahil Cad. No:1',
    menu: [
      { id: '1', name: 'Karışık Tost', price: 85, desc: 'Kaşar, sucuk, sosis, ketçap, mayonez' },
      { id: '2', name: 'Limonata', price: 40, desc: 'Taze sıkım ev yapımı ferahlatıcı limonata' }
    ]
  },
  { 
    id: 'm2', name: 'Balıkçı Hasan', category: 'yemek', rating: 4.9, ratingCount: 22, time: '30-45 dk', tags: ['Deniz Ürünleri'], image: '#1565c0', address: 'Liman Sok. No:5',
    menu: [
      { id: '3', name: 'Balık Ekmek', price: 120, desc: 'Taze uskumru, yeşillik, soğan' },
      { id: '4', name: 'Kalamar Tava', price: 200, desc: 'Özel sos ile' }
    ]
  },
  { 
    id: 'm3', name: 'Sahil Mini Market', category: 'market', rating: 4.5, ratingCount: 8, time: '10-20 dk', tags: ['Atıştırmalık', 'İçecek'], image: '#f57c00', address: 'Merkez Mah. Meydan Sok. No:12',
    menu: [
      { id: '5', name: 'Cips Klasik', price: 35, desc: 'Büyük boy patates cipsi' },
      { id: '6', name: 'Buzlu Çay', price: 25, desc: 'Soğuk şeftali aromalı' }
    ]
  }
];

let orders = [];

// --- API ROUTES ---

// Get all data (initial load)
app.get('/api/data', (req, res) => {
  res.json({ users, merchants, orders });
});

// Place new order
app.post('/api/orders', (req, res) => {
  const newOrder = {
    ...req.body,
    id: `SİP-${Math.floor(1000 + Math.random() * 9000)}`,
    courierId: null,
    createdAt: new Date()
  };
  // Add to the beginning so newest is first
  orders = [newOrder, ...orders];
  res.status(201).json(newOrder);
});

// Update order status
app.patch('/api/orders/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, courierId } = req.body;
  
  orders = orders.map(o => {
    if (o.id === id) {
      const updated = { ...o, status };
      if (courierId) updated.courierId = courierId;
      return updated;
    }
    return o;
  });
  res.json({ success: true });
});

// Submit rating
app.post('/api/orders/:id/rate', (req, res) => {
  const { id } = req.params;
  const { merchantRating, courierRating } = req.body;
  
  let targetOrder = null;
  orders = orders.map(o => {
    if (o.id === id) {
      targetOrder = { ...o, isRated: true, merchantRating, courierRating };
      return targetOrder;
    }
    return o;
  });

  if (targetOrder) {
    if (merchantRating) {
      merchants = merchants.map(m => {
        if (m.id === targetOrder.merchantId) {
          const currentCount = m.ratingCount || 0;
          const currentRating = m.rating || 5;
          const totalPoints = (currentRating * currentCount) + merchantRating;
          const newCount = currentCount + 1;
          return { ...m, rating: Number((totalPoints / newCount).toFixed(1)), ratingCount: newCount };
        }
        return m;
      });
    }

    if (courierRating && targetOrder.courierId) {
      users = users.map(u => {
        if (u.id === targetOrder.courierId) {
          const currentCount = u.ratingCount || 0;
          const currentRating = u.rating || 5;
          const totalPoints = (currentRating * currentCount) + courierRating;
          const newCount = currentCount + 1;
          return { ...u, rating: Number((totalPoints / newCount).toFixed(1)), ratingCount: newCount };
        }
        return u;
      });
    }
  }

  res.json({ success: true });
});

// Update merchant (image, etc.)
app.patch('/api/merchants/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  
  merchants = merchants.map(m => {
    if (m.id === id) {
      return { ...m, ...updates };
    }
    return m;
  });
  res.json({ success: true });
});

// Add merchant product
app.post('/api/merchants/:id/menu', (req, res) => {
  const { id } = req.params;
  const product = { ...req.body, id: Date.now().toString() };
  
  merchants = merchants.map(m => {
    if (m.id === id) {
      return { ...m, menu: [...m.menu, product] };
    }
    return m;
  });
  res.status(201).json(product);
});

// Edit merchant product
app.put('/api/merchants/:id/menu/:productId', (req, res) => {
  const { id, productId } = req.params;
  const updates = req.body;
  
  merchants = merchants.map(m => {
    if (m.id === id) {
      return { 
        ...m, 
        menu: m.menu.map(p => p.id === productId ? { ...p, ...updates } : p) 
      };
    }
    return m;
  });
  res.json({ success: true });
});

// Remove merchant product
app.delete('/api/merchants/:id/menu/:productId', (req, res) => {
  const { id, productId } = req.params;
  
  merchants = merchants.map(m => {
    if (m.id === id) {
      return { ...m, menu: m.menu.filter(p => p.id !== productId) };
    }
    return m;
  });
  res.json({ success: true });
});

// Update user profile
app.patch('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body; // could include `favorites` array
  
  users = users.map(u => {
    if (u.id === id) {
      return { ...u, ...updates };
    }
    return u;
  });
  res.json({ success: true });
});

// Toggle user favorite
app.post('/api/users/:id/favorites/toggle', (req, res) => {
  const { id } = req.params;
  const { merchantId } = req.body;
  
  let updatedFavs = [];
  users = users.map(u => {
    if (u.id === id) {
      const favs = u.favorites || [];
      if (favs.includes(merchantId)) {
        updatedFavs = favs.filter(fid => fid !== merchantId);
      } else {
        updatedFavs = [...favs, merchantId];
      }
      return { ...u, favorites: updatedFavs };
    }
    return u;
  });
  
  res.json({ success: true, favorites: updatedFavs });
});

// Add new user
app.post('/api/users', (req, res) => {
  const newUser = req.body;
  users.push(newUser);
  res.status(201).json({ success: true, user: newUser });
});

// Delete a user
app.delete('/api/users/:id', (req, res) => {
  const { id } = req.params;
  users = users.filter(u => u.id !== id);
  res.json({ success: true });
});

// Delete a merchant
app.delete('/api/merchants/:id', (req, res) => {
  const { id } = req.params;
  merchants = merchants.filter(m => m.id !== id);
  res.json({ success: true });
});

// Delete an order
app.delete('/api/orders/:id', (req, res) => {
  const { id } = req.params;
  orders = orders.filter(o => o.id !== id);
  res.json({ success: true });
});

const PORT = 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Synchronization Server running on http://0.0.0.0:${PORT}`);
});
