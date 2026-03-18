import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, Plus, Edit2, Trash2, ArrowLeft, PackageCheck, LogOut, Settings, List, ShoppingBag, Bike } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function MerchantView() {
  const { currentUser, merchants, addProduct, removeProduct, updateProduct, updateMerchant, logout, orders, updateOrderStatus, placeOrder, setOrders, users } = useApp();
  const navigate = useNavigate();
  
  // Find current merchant data
  const myStore = merchants.find(m => m.id === currentUser?.id);
  const myOrders = orders.filter(o => o.merchantId === currentUser?.id);

  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard, menu, settings, summary
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProd, setNewProd] = useState({ name: '', price: '', desc: '' });
  const [editingProdId, setEditingProdId] = useState(null);
  const [editProdForm, setEditProdForm] = useState({ name: '', price: '', desc: '' });
  
  const [storeImageInput, setStoreImageInput] = useState(myStore?.image || '');

  const NEIGHBORHOODS = ['Düz Mahalle', 'Dereiçi Mahallesi', 'Kacalı Mahallesi', 'Mersin Köyü', 'Çınar Mahallesi', 'Diğer'];

  const [showCourierForm, setShowCourierForm] = useState(false);
  const [courierCart, setCourierCart] = useState([]);
  const [courierForm, setCourierForm] = useState({ 
    neighborhood: NEIGHBORHOODS[0], 
    dest: '', 
    phone: '', 
    note: '' 
  });

  const courierCartTotal = courierCart.reduce((sum, item) => sum + item.price, 0);

  const handleAddToCourierCart = (product) => {
    setCourierCart(prev => [...prev, product]);
  };
  const handleRemoveFromCourierCart = (index) => {
    setCourierCart(prev => prev.filter((_, i) => i !== index));
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleAdd = () => {
    if(!newProd.name || !newProd.price) return;
    addProduct(currentUser.id, { ...newProd, price: parseFloat(newProd.price) });
    setShowAddForm(false);
    setNewProd({ name: '', price: '', desc: '' });
  };

  const handleEditSave = () => {
    if(!editProdForm.name || !editProdForm.price) return;
    updateProduct(currentUser.id, editingProdId, { ...editProdForm, price: parseFloat(editProdForm.price) });
    setEditingProdId(null);
  };

  const handleCustomCourier = async (e) => {
    e.preventDefault();
    if (courierCart.length === 0) return alert('Lütfen kuryeye verilecek en az 1 ürün ekleyin.');
    if (!courierForm.dest) return alert('Lütfen açık adres girin.');
    
    // Strict Phone Validation
    const phoneRegex = /^(05|5)[0-9]{9}$/;
    const cleanPhone = courierForm.phone.replace(/\s/g, '');
    if (!phoneRegex.test(cleanPhone)) {
      return alert('Lütfen geçerli bir telefon numarası girin. Örn: 0555 000 00 00 veya 555 000 00 00');
    }

    const fullAddress = `${courierForm.neighborhood} - ${courierForm.dest}`;
    
    const payload = {
      customerId: 'guest',
      customerPhone: cleanPhone,
      merchantId: currentUser.id,
      merchantName: myStore.name,
      items: courierCart,
      total: courierCartTotal,
      paymentMethod: 'Nakit (Kuryede)',
      orderNote: courierForm.note,
      addressDirections: '',
      status: 'ready', // Straight to courier pool
      dest: fullAddress
    };
    
    try {
      const res = await fetch('http://localhost:3001/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const newOrder = await res.json();
      
      // Update local state so it appears in Courier & Merchant panels instantly
      if (newOrder && newOrder.id) {
        setOrders(prev => [newOrder, ...prev]);
      }
      
      alert('Kurye talebiniz havuza eklendi!');
      setShowCourierForm(false);
      setCourierCart([]);
      setCourierForm({ neighborhood: NEIGHBORHOODS[0], dest: '', phone: '', note: '' });
    } catch(e) {
      console.error(e);
      alert('Talep gönderilirken hata oluştu.');
    }
  };

  if(!myStore) return <div style={{padding:'24px', textAlign:'center'}}>Lütfen geçerli bir bayi ile giriş yapın. <button className="btn" onClick={handleLogout}>Çıkış</button></div>;

  const pendingOrders = myOrders.filter(o => o.status === 'pending');
  const activeOrders = myOrders.filter(o => ['preparing', 'ready'].includes(o.status));
  const deliveredOrders = myOrders.filter(o => ['delivered', 'cancelled'].includes(o.status));
  const allActiveForDash = myOrders.filter(o => ['pending', 'preparing', 'ready'].includes(o.status));

  // Compute daily summary
  const dailyTotalPoints = deliveredOrders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + o.total, 0);
  const dailyTotalCount = deliveredOrders.filter(o => o.status === 'delivered').length;
  const addressTally = deliveredOrders.reduce((acc, order) => {
    if (order.status !== 'delivered') return acc;
    const baseAddr = order.dest.split('-')[0].trim() || order.dest; // simple grouping logic
    acc[baseAddr] = (acc[baseAddr] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="animate-fade-in" style={{ backgroundColor: '#f0f4f8', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Header */}
      <div style={{ background: 'var(--color-surface)', padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: 'var(--shadow-sm)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{myStore.name}</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-success)', margin: 0, fontWeight: 500 }}>Bayi Paneli - Açık</p>
          </div>
        </div>
        <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}>
          <LogOut size={24} />
        </button>
      </div>

      <div style={{ padding: '20px', flex: 1 }}>
        
        {/* Tab Navigation */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '24px', paddingBottom: '4px' }}>
           <button className={`btn ${activeTab === 'dashboard' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '8px 16px', borderRadius: '12px', flexGrow: 1, justifyContent: 'center' }} onClick={() => setActiveTab('dashboard')}>
             <ShoppingBag size={18} /> Siparişler
           </button>
           <button className={`btn ${activeTab === 'menu' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '8px 16px', borderRadius: '12px', flexGrow: 1, justifyContent: 'center' }} onClick={() => setActiveTab('menu')}>
             <List size={18} /> Menüm
           </button>
           <button className={`btn ${activeTab === 'summary' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '8px 16px', borderRadius: '12px', flexGrow: 1, justifyContent: 'center' }} onClick={() => setActiveTab('summary')}>
             <List size={18} /> Günlük Özet
           </button>
           <button className={`btn ${activeTab === 'settings' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '8px 16px', borderRadius: '12px', flexGrow: 1, justifyContent: 'center' }} onClick={() => setActiveTab('settings')}>
             <Settings size={18} /> Ayarlar
           </button>
        </div>

        {activeTab === 'dashboard' && (
          <>
            {/* Dashboard Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
              <div className="card" style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))', color: 'white' }}>
                <h3 style={{ fontSize: '0.9rem', opacity: 0.9, color: 'white' }}>Aktif Sipariş</h3>
                <p style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{activeOrders.length}</p>
              </div>
              <div className="card">
                <h3 style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Bekleyen Onay</h3>
                <p style={{ fontSize: '1.8rem', fontWeight: 'bold', color: pendingOrders.length > 0 ? 'var(--color-warning)' : 'var(--color-text-main)' }}>{pendingOrders.length}</p>
              </div>
            </div>

        {/* Live Orders Section */}
        {allActiveForDash.length > 0 && (
          <div style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '12px' }}>Gelen Siparişler</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {allActiveForDash.map(order => (
                <div key={order.id} className="card" style={{ borderLeft: order.status==='pending' ? '4px solid var(--color-warning)' : order.status==='preparing' ? '4px solid var(--color-primary)' : '4px solid #eee' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: 600 }}>{order.id}</span>
                      <span style={{ fontSize: '0.75rem', background: order.paymentMethod === 'Kredi Kartı' ? 'rgba(233, 30, 99, 0.1)' : '#eee', color: order.paymentMethod === 'Kredi Kartı' ? 'var(--color-accent)' : '#555', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>
                        {order.paymentMethod || 'Nakit'}
                      </span>
                    </div>
                    <span style={{ fontWeight: 'bold', color: 'var(--color-primary-dark)' }}>{order.total}₺</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', margin: '0 0 12px 0', color: 'var(--color-text-muted)' }}>
                    {order.items.length} ürün - {order.status === 'pending' ? 'Yeni Sipariş' : order.status === 'preparing' ? 'Hazırlanıyor' : order.status === 'ready' ? 'Kurye Bekliyor' : 'Teslim Edildi'}
                  </p>
                  
                  <div style={{ background: 'var(--color-background)', padding: '12px', borderRadius: '8px', marginBottom: '16px' }}>
                    <h5 style={{ margin: '0 0 8px 0', fontSize: '0.9rem', color: 'var(--color-text-main)' }}>Sipariş İçeriği:</h5>
                    <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '0.85rem', color: 'var(--color-text-main)' }}>
                      {order.items.map((it, idx) => (
                        <li key={idx} style={{ paddingBottom: '4px' }}>1x {it.name} - {it.price}₺</li>
                      ))}
                    </ul>
                    {order.orderNote && (
                      <p style={{ margin: '8px 0 0 0', fontSize: '0.85rem', fontStyle: 'italic', borderTop: '1px solid #ddd', paddingTop: '8px' }}>
                        <strong>Not:</strong> {order.orderNote}
                      </p>
                    )}
                  </div>
                  
                  {/* Courier Assigment Info (if assigned) */}
                  {order.courierId && (
                    <div style={{ background: 'rgba(11, 150, 137, 0.05)', border: '1px solid var(--color-primary-light)', padding: '12px', borderRadius: '8px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ background: 'white', padding: '8px', borderRadius: '50%' }}>
                        <Bike size={20} color="var(--color-primary)" />
                      </div>
                      <div>
                        {(() => {
                          const courier = users.find(u => u.id === order.courierId);
                          return courier ? (
                            <>
                              <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-primary-dark)' }}>Kurye Atandı: {courier.name}</p>
                              <p style={{ margin: '2px 0 0 0', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>İletişim: {courier.phone}</p>
                            </>
                          ) : (
                            <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-primary-dark)' }}>Kurye Yolda</p>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                  
                  {order.status === 'pending' && (
                    <button className="btn btn-primary" style={{ width: '100%', padding: '8px', fontSize: '0.9rem' }} onClick={() => updateOrderStatus(order.id, 'preparing')}>
                      Onayla ve Hazırla
                    </button>
                  )}
                  {order.status === 'preparing' && (
                    <button className="btn" style={{ width: '100%', padding: '8px', fontSize: '0.9rem', background: '#eee', color: 'var(--color-success)', border: '1px solid var(--color-success)' }} onClick={() => updateOrderStatus(order.id, 'ready')}>
                      Sipariş Hazır (Kurye Çağır)
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Custom Courier Request */}
        <div style={{ marginTop: '24px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.1rem' }}>Özel Kurye Çağır</h3>
            <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => setShowCourierForm(!showCourierForm)}>
              {showCourierForm ? 'Kapat' : '+ Yeni Talep'}
            </button>
          </div>
          
          {showCourierForm && (
            <form onSubmit={handleCustomCourier} className="card animate-slide-up" style={{ marginTop: '16px', borderLeft: '4px solid var(--color-accent)' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
                Sistem dışı bir paketi göndermek için kurye ağına doğrudan talep oluşturun.
              </p>
              
              <div style={{ marginBottom: '16px', border: '1px solid #eee', padding: '12px', borderRadius: '8px' }}>
                <label className="input-label" style={{ marginBottom: '8px', display: 'block' }}>Siparişe Eklenecek Ürünler</label>
                <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
                  {myStore.menu.map(item => (
                    <button type="button" key={item.id} className="btn btn-secondary" style={{ whiteSpace: 'nowrap', fontSize: '0.8rem', padding: '6px 12px' }} onClick={() => handleAddToCourierCart(item)}>
                      + {item.name} ({item.price}₺)
                    </button>
                  ))}
                  {myStore.menu.length === 0 && <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Menünüzde ürün bulunmuyor.</span>}
                </div>
                
                {courierCart.length > 0 && (
                  <div style={{ marginTop: '12px', background: '#f9f9f9', padding: '12px', borderRadius: '8px' }}>
                    <h5 style={{ margin: '0 0 8px 0' }}>Sipariş İçeriği:</h5>
                    <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '0.85rem' }}>
                      {courierCart.map((cpt, i) => (
                         <li key={i} style={{ marginBottom: '4px' }}>
                           {cpt.name} - {cpt.price}₺ 
                           <button type="button" style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', marginLeft: '8px', fontSize: '0.75rem', fontWeight: 'bold' }} onClick={() => handleRemoveFromCourierCart(i)}>Sil</button>
                         </li>
                      ))}
                    </ul>
                    <div style={{ marginTop: '8px', fontWeight: 'bold', borderTop: '1px solid #ddd', paddingTop: '8px' }}>Toplam Tutar: {courierCartTotal}₺</div>
                  </div>
                )}
              </div>

              <div className="input-group">
                <label className="input-label">Mahalle Seçimi (Perşembe)</label>
                <select className="input-field" value={courierForm.neighborhood} onChange={e => setCourierForm({...courierForm, neighborhood: e.target.value})} style={{ padding: '12px' }}>
                  {NEIGHBORHOODS.map(hood => <option key={hood} value={hood}>{hood}</option>)}
                </select>
              </div>

              <div className="input-group">
                <label className="input-label">Açık Adres (Sokak, Bina, Daire)</label>
                <textarea rows="2" className="input-field" placeholder="Açık Adres" value={courierForm.dest} onChange={e => setCourierForm({...courierForm, dest: e.target.value})} />
              </div>

              <div className="input-group">
                <label className="input-label">Alıcı Telefonu <span style={{color:'var(--color-danger)'}}>* Zorunlu</span></label>
                <input type="tel" className="input-field" placeholder="0555 000 00 00" value={courierForm.phone} onChange={e => setCourierForm({...courierForm, phone: e.target.value})} />
              </div>

              <div className="input-group">
                <label className="input-label">Paket Notu (Örn: Cam eşya, zile basma)</label>
                <input type="text" className="input-field" value={courierForm.note} onChange={e => setCourierForm({...courierForm, note: e.target.value})} />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }}>
                <Bike size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} /> Talebi Gönder
              </button>
            </form>
          )}
        </div>

        {/* Collapsed Delivered Orders */}
        {deliveredOrders.length > 0 && (
          <details style={{ marginTop: '32px', borderTop: '1px solid #ddd', paddingTop: '16px' }}>
            <summary style={{ cursor: 'pointer', fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
              Geçmiş Siparişler ({deliveredOrders.length})
            </summary>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
              {deliveredOrders.map(order => (
                <div key={order.id} className="card" style={{ padding: '12px', opacity: 0.8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 600 }}>{order.id}</span>
                    <span style={{ fontWeight: 'bold' }}>{order.total}₺</span>
                  </div>
                  <div style={{ fontSize: '0.85rem', marginTop: '8px', color: order.status === 'delivered' ? 'var(--color-success)' : 'var(--color-danger)' }}>
                    {order.status === 'delivered' ? 'Teslim Edildi' : 'İptal Edildi'}
                  </div>
                </div>
              ))}
            </div>
          </details>
        )}

          </>
        )}

        {/* --- SUMMARY TAB --- */}
        {activeTab === 'summary' && (
          <div className="animate-fade-in" style={{ paddingBottom: '32px' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '1.2rem' }}>Günlük Özet</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
              <div className="card" style={{ background: 'linear-gradient(135deg, var(--color-success), #4caf50)', color: 'white' }}>
                 <h4 style={{ margin: 0, fontSize: '0.9rem', opacity: 0.9 }}>Toplam Paket</h4>
                 <p style={{ margin: '8px 0 0 0', fontSize: '2rem', fontWeight: 'bold' }}>{dailyTotalCount}</p>
              </div>
              <div className="card" style={{ background: 'linear-gradient(135deg, var(--color-primary-dark), var(--color-primary))', color: 'white' }}>
                 <h4 style={{ margin: 0, fontSize: '0.9rem', opacity: 0.9 }}>Toplam Ciro</h4>
                 <p style={{ margin: '8px 0 0 0', fontSize: '2rem', fontWeight: 'bold' }}>{dailyTotalPoints}₺</p>
              </div>
            </div>

            <h4 style={{ marginBottom: '12px', color: 'var(--color-primary-dark)' }}>Dağıtım Bölgeleri / Mahalleler</h4>
            <div className="card" style={{ padding: '16px' }}>
              {Object.keys(addressTally).length === 0 ? (
                 <p style={{ color: 'var(--color-text-muted)', margin: 0 }}>Bugün henüz teslimat yapılmadı.</p>
              ) : (
                <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                  {Object.entries(addressTally).map(([addr, count], i) => (
                    <li key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: i < Object.keys(addressTally).length - 1 ? '1px solid #eee' : 'none' }}>
                      <span style={{ fontWeight: 500 }}>{addr}</span>
                      <span style={{ background: 'rgba(11, 150, 137, 0.1)', color: 'var(--color-primary-dark)', padding: '2px 8px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 'bold' }}>{count} Paket</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* Product Menu Management */}
        {activeTab === 'menu' && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Menüm</h3>
          <button 
            className="btn btn-primary" 
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
            onClick={() => setShowAddForm(!showAddForm)}
          >
            <Plus size={18} /> Ürün Ekle
          </button>
        </div>

        {/* Add Product Form */}
        {showAddForm && (
          <div className="card animate-slide-up" style={{ marginBottom: '24px', border: '2px dashed var(--color-primary-light)' }}>
            <h4 style={{ marginBottom: '16px', color: 'var(--color-primary-dark)' }}>Yeni Ürün</h4>
            
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <div style={{ width: '80px', height: '80px', borderRadius: '12px', background: 'rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <Camera size={28} color="var(--color-text-muted)" />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Ürün Adı</label>
              <input type="text" className="input-field" placeholder="Örn: Ayvalık Tostu" value={newProd.name} onChange={e=>setNewProd({...newProd, name: e.target.value})} />
            </div>

            <div className="input-group">
              <label className="input-label">Fiyat (₺)</label>
              <input type="number" className="input-field" placeholder="0.00" value={newProd.price} onChange={e=>setNewProd({...newProd, price: e.target.value})} />
            </div>

            <div className="input-group">
              <label className="input-label">Açıklama (Özellikler)</label>
              <textarea className="input-field" rows="2" placeholder="İçindekiler..." value={newProd.desc} onChange={e=>setNewProd({...newProd, desc: e.target.value})}></textarea>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
              <button className="btn" style={{ flex: 1, background: '#eee', color: '#555' }} onClick={() => setShowAddForm(false)}>İptal</button>
              <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleAdd}>Kaydet</button>
            </div>
          </div>
        )}

        {/* Product List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {myStore.menu.map(product => (
            <div key={product.id} className="card" style={{ display: 'flex', padding: '12px', gap: '12px' }}>
              <div style={{ width: '70px', height: '70px', background: 'var(--color-background)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <PackageCheck size={24} color="var(--color-primary)" />
              </div>
              
              {editingProdId === product.id ? (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <input type="text" className="input-field" style={{ padding: '8px' }} value={editProdForm.name} onChange={e => setEditProdForm({...editProdForm, name: e.target.value})} />
                  <input type="number" className="input-field" style={{ padding: '8px' }} value={editProdForm.price} onChange={e => setEditProdForm({...editProdForm, price: e.target.value})} />
                  <textarea className="input-field" style={{ padding: '8px' }} rows="1" value={editProdForm.desc} onChange={e => setEditProdForm({...editProdForm, desc: e.target.value})}></textarea>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={handleEditSave}>Kaydet</button>
                    <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={() => setEditingProdId(null)}>İptal</button>
                  </div>
                </div>
              ) : (
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <h4 style={{ margin: 0, fontSize: '1rem' }}>{product.name}</h4>
                    <span style={{ fontWeight: 'bold', color: 'var(--color-primary-dark)' }}>{product.price}₺</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', margin: '4px 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {product.desc}
                  </p>
                  <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                    <button style={{ background: 'none', border: 'none', color: 'var(--color-accent)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', cursor: 'pointer' }} onClick={() => {
                      setEditingProdId(product.id);
                      setEditProdForm({ name: product.name, price: product.price, desc: product.desc });
                    }}>
                      <Edit2 size={14} /> Düzenle
                    </button>
                    <button style={{ background: 'none', border: 'none', color: 'var(--color-danger)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', cursor: 'pointer' }} onClick={() => removeProduct(currentUser.id, product.id)}>
                      <Trash2 size={14} /> Sil
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
        {myStore.menu.length === 0 && <p style={{textAlign:'center', color:'var(--color-text-muted)'}}>Henüz ürün eklemediniz.</p>}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="card animate-fade-in" style={{ padding: '24px' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Mağaza Görseli Ayarları</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
              Müşterilerin ana sayfada gördüğü işletme fotoğrafını (banner) buradan değiştirebilirsiniz. Resim URL'si girin veya renk kodu yazın.
            </p>
            
            <div style={{ marginBottom: '20px', height: '140px', background: myStore.image, borderRadius: '12px', position: 'relative', overflow: 'hidden' }}>
              {myStore.image.startsWith('http') && <img src={myStore.image} alt="Store Cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
              <div style={{ position: 'absolute', bottom: '8px', right: '8px', background: 'rgba(0,0,0,0.5)', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '0.7rem' }}>
                Önizleme
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Fotoğraf URL'si</label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="https://... Veya #1565c0 gibi bir renk" 
                value={storeImageInput} 
                onChange={e => setStoreImageInput(e.target.value)} 
              />
            </div>

            <button 
              className="btn btn-primary" 
              style={{ width: '100%', marginTop: '8px' }}
              onClick={() => {
                updateMerchant(currentUser.id, { image: storeImageInput });
                alert('Mağaza görseli güncellendi!');
              }}
            >
              Görseli Kaydet
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
