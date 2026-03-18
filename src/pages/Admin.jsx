import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, Store, Bike, LogOut, Trash2, Edit2, CheckCircle2, PackageSearch } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AdminView() {
  const { currentUser, logout, users, setUsers, addUser, updateUser, deleteUser, merchants, setMerchants, updateMerchant, deleteMerchant, orders, updateOrderStatus, setOrders, deleteOrder } = useApp();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('users'); // users, merchants, orders, couriers

  const [editingUserId, setEditingUserId] = useState(null);
  const [editUserForm, setEditUserForm] = useState({ name: '', address: '' });

  const [editingMerchantId, setEditingMerchantId] = useState(null);
  const [editMerchantForm, setEditMerchantForm] = useState({ name: '', time: '', image: '', address: '' });

  const [editingOrderId, setEditingOrderId] = useState(null);
  const [editOrderForm, setEditOrderForm] = useState({ dest: '', total: '' });

  // Add Forms States
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserForm, setNewUserForm] = useState({ name: '', id: '', address: '', role: 'customer' });

  const [showAddMerchant, setShowAddMerchant] = useState(false);
  const [newMerchantForm, setNewMerchantForm] = useState({ name: '', id: '', category: 'yemek', time: '15-25 dk', image: '#1565c0', address: '' });

  // Custom Delete Modal State
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, type: '', id: null, message: '' });

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getCustomers = () => users.filter(u => u.role === 'customer');
  const getCouriers = () => users.filter(u => u.role === 'courier');

  const handleDeleteUser = (id) => {
    setDeleteModal({ isOpen: true, type: 'user', id, message: 'Bu kullanıcıyı silmek istediğinize emin misiniz?' });
  };

  const startEditUser = (user) => {
    setEditingUserId(user.id);
    setEditUserForm({ name: user.name, address: user.address || '' });
  };

  const saveEditUser = () => {
    updateUser(editingUserId, editUserForm);
    setEditingUserId(null);
  };

  const startEditMerchant = (merchant) => {
    setEditingMerchantId(merchant.id);
    setEditMerchantForm({ name: merchant.name, category: merchant.category || 'yemek', time: merchant.time || '', image: merchant.image || '', address: merchant.address || '' });
  };

  const saveEditMerchant = () => {
    updateMerchant(editingMerchantId, editMerchantForm);
    setEditingMerchantId(null);
  };

  const handleDeleteMerchant = (id) => {
    setDeleteModal({ isOpen: true, type: 'merchant', id, message: 'Bu bayiyi silmek istediğinize emin misiniz?' });
  };

  const startEditOrder = (order) => {
    setEditingOrderId(order.id);
    setEditOrderForm({ dest: order.dest, total: order.total });
  };

  const saveEditOrder = () => {
    setOrders(prev => prev.map(o => o.id === editingOrderId ? { ...o, ...editOrderForm } : o));
    setEditingOrderId(null);
  };

  const handleAddUser = () => {
    if(!newUserForm.name || !newUserForm.id) return alert('Ad ve ID zorunludur!');

    const newUserObj = {
      id: newUserForm.id,
      name: newUserForm.name,
      role: newUserForm.role,
    };

    if (newUserForm.role === 'customer') {
      newUserObj.address = newUserForm.address || 'Belirtilmedi';
    } else if (newUserForm.role === 'courier') {
      newUserObj.isOnline = false;
      newUserObj.deliveries = 0;
      newUserObj.rating = 5;
      newUserObj.ratingCount = 0;
    }

    addUser(newUserObj);
    setShowAddUser(false);
    setNewUserForm({ name: '', id: '', address: '', role: 'customer' });
  };

  const handleAddMerchant = () => {
    if(!newMerchantForm.name || !newMerchantForm.id) return alert('Ad ve ID zorunludur!');
    setMerchants(prev => [...prev, {
      id: newMerchantForm.id,
      name: newMerchantForm.name,
      category: newMerchantForm.category,
      rating: 5.0,
      time: newMerchantForm.time,
      image: newMerchantForm.image,
      address: newMerchantForm.address || 'Belirtilmedi',
      tags: ['Yeni'],
      menu: []
    }]);
    setShowAddMerchant(false);
    setNewMerchantForm({ name: '', id: '', category: 'yemek', time: '15-25 dk', image: '#1565c0', address: '' });
  };

  const handleDeleteOrder = (id) => {
    setDeleteModal({ isOpen: true, type: 'order', id, message: 'Bu siparişi iptal edip silmek istediğinize emin misiniz?' });
  };

  const confirmDelete = () => {
    const { type, id } = deleteModal;
    if (type === 'user') {
      deleteUser(id);
    } else if (type === 'merchant') {
      deleteMerchant(id);
    } else if (type === 'order') {
      deleteOrder(id);
    }
    setDeleteModal({ isOpen: false, type: '', id: null, message: '' });
  };

  return (
    <div className="animate-fade-in" style={{ backgroundColor: '#f0f4f8', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ background: '#1c2526', color: 'white', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 10 }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Yönetim Paneli</h2>
          <p style={{ margin: 0, fontSize: '0.85rem', opacity: 0.8 }}>Yetkili: {currentUser?.name}</p>
        </div>
        <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
          Çıkış <LogOut size={20} />
        </button>
      </div>

      <div style={{ padding: '20px', flex: 1, maxWidth: '800px', margin: '0 auto', width: '100%' }}>
        {/* Tab Navigation */}
        <div className="admin-tabs" style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
           <button className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '8px 16px', borderRadius: '24px', flexGrow: 1, justifyContent: 'center' }} onClick={() => setActiveTab('users')}>
             <Users size={18} /> Müşteriler
           </button>
           <button className={`btn ${activeTab === 'merchants' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '8px 16px', borderRadius: '24px', flexGrow: 1, justifyContent: 'center' }} onClick={() => setActiveTab('merchants')}>
             <Store size={18} /> Bayiler
           </button>
           <button className={`btn ${activeTab === 'couriers' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '8px 16px', borderRadius: '24px', flexGrow: 1, justifyContent: 'center' }} onClick={() => setActiveTab('couriers')}>
             <Bike size={18} /> Kuryeler
           </button>
           <button className={`btn ${activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '8px 16px', borderRadius: '24px', flexGrow: 1, justifyContent: 'center' }} onClick={() => setActiveTab('orders')}>
             <PackageSearch size={18} /> Siparişler
           </button>
        </div>

        {/* --- USERS TAB --- */}
        {activeTab === 'users' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, color: 'var(--color-primary-dark)' }}>Kayıtlı Müşteriler</h3>
              <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => setShowAddUser(!showAddUser)}>
                {showAddUser ? 'Kapat' : '+ Yeni Müşteri Ekle'}
              </button>
            </div>

            {showAddUser && (
              <div className="card animate-slide-up" style={{ padding: '16px', borderLeft: '4px solid var(--color-primary)' }}>
                <h4 style={{ margin: '0 0 12px 0' }}>Yeni Müşteri Oluştur</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <input type="text" className="input" placeholder="Müşteri Adı Soyadı" value={newUserForm.name} onChange={e => setNewUserForm({...newUserForm, name: e.target.value})} />
                  <input type="text" className="input" placeholder="Kullanıcı ID (Örn: c2)" value={newUserForm.id} onChange={e => setNewUserForm({...newUserForm, id: e.target.value})} />
                  <input type="text" className="input" placeholder="Adres" value={newUserForm.address} onChange={e => setNewUserForm({...newUserForm, address: e.target.value})} />
                  <button className="btn btn-primary" style={{ marginTop: '8px' }} onClick={handleAddUser}>Oluştur ve Kaydet</button>
                </div>
              </div>
            )}

            {getCustomers().map(u => (
              <div key={u.id} className="card animate-slide-up" style={{ padding: '16px' }}>
                {editingUserId === u.id ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <input type="text" className="input" value={editUserForm.name} onChange={e => setEditUserForm({...editUserForm, name: e.target.value})} placeholder="Müşteri Adı" />
                    <input type="text" className="input" value={editUserForm.address} onChange={e => setEditUserForm({...editUserForm, address: e.target.value})} placeholder="Adres" />
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn btn-primary" onClick={saveEditUser}>Kaydet</button>
                      <button className="btn btn-secondary" onClick={() => setEditingUserId(null)}>İptal</button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h4 style={{ margin: '0 0 4px 0' }}>{u.name}</h4>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>ID: {u.id} <br/> Adres: {u.address}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button style={{ background: 'none', border: 'none', color: 'var(--color-accent)', cursor: 'pointer' }} onClick={() => startEditUser(u)}><Edit2 size={20} /></button>
                      <button style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer' }} onClick={() => handleDeleteUser(u.id)}><Trash2 size={20} /></button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {getCustomers().length === 0 && <p style={{ color: 'var(--color-text-muted)' }}>Müşteri bulunamadı.</p>}
          </div>
        )}

        {/* --- MERCHANTS TAB --- */}
        {activeTab === 'merchants' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, color: 'var(--color-primary-dark)' }}>Kayıtlı Bayiler</h3>
              <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => setShowAddMerchant(!showAddMerchant)}>
                {showAddMerchant ? 'Kapat' : '+ Yeni Bayi Ekle'}
              </button>
            </div>

            {showAddMerchant && (
              <div className="card animate-slide-up" style={{ padding: '16px', borderLeft: '4px solid var(--color-accent)' }}>
                <h4 style={{ margin: '0 0 12px 0' }}>Yeni Bayi Oluştur</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <input type="text" className="input" placeholder="Bayi/Restoran Adı" value={newMerchantForm.name} onChange={e => setNewMerchantForm({...newMerchantForm, name: e.target.value})} />
                  <input type="text" className="input" placeholder="Bayi ID (Örn: m3)" value={newMerchantForm.id} onChange={e => setNewMerchantForm({...newMerchantForm, id: e.target.value})} />
                  <input type="text" className="input" placeholder="Adres" value={newMerchantForm.address} onChange={e => setNewMerchantForm({...newMerchantForm, address: e.target.value})} />
                  <select className="input" value={newMerchantForm.category} onChange={e => setNewMerchantForm({...newMerchantForm, category: e.target.value})}>
                    <option value="yemek">Yemek / Restoran</option>
                    <option value="market">Market</option>
                  </select>
                  <input type="text" className="input" placeholder="Teslimat Süresi (Örn: 20-30 dk)" value={newMerchantForm.time} onChange={e => setNewMerchantForm({...newMerchantForm, time: e.target.value})} />
                  <button className="btn btn-primary" style={{ marginTop: '8px' }} onClick={handleAddMerchant}>Oluştur ve Kaydet</button>
                </div>
              </div>
            )}

            {merchants.map(m => (
              <div key={m.id} className="card animate-slide-up" style={{ padding: '16px' }}>
                {editingMerchantId === m.id ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <input type="text" className="input" value={editMerchantForm.name} onChange={e => setEditMerchantForm({...editMerchantForm, name: e.target.value})} placeholder="Bayi Adı" />
                    <select className="input" value={editMerchantForm.category} onChange={e => setEditMerchantForm({...editMerchantForm, category: e.target.value})}>
                      <option value="yemek">Yemek / Restoran</option>
                      <option value="market">Market</option>
                    </select>
                    <input type="text" className="input" value={editMerchantForm.address} onChange={e => setEditMerchantForm({...editMerchantForm, address: e.target.value})} placeholder="Açık Adres" />
                    <input type="text" className="input" value={editMerchantForm.time} onChange={e => setEditMerchantForm({...editMerchantForm, time: e.target.value})} placeholder="Teslimat Süresi (Örn: 15-25 dk)" />
                    <input type="text" className="input" value={editMerchantForm.image} onChange={e => setEditMerchantForm({...editMerchantForm, image: e.target.value})} placeholder="Kapak Görseli URL veya Renk Kodu" />
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn btn-primary" onClick={saveEditMerchant}>Kaydet</button>
                      <button className="btn btn-secondary" onClick={() => setEditingMerchantId(null)}>İptal</button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h4 style={{ margin: '0 0 4px 0' }}>{m.name}</h4>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>ID: {m.id} • {m.menu.length} Ürün <br/> Adres: {m.address || 'Belirtilmedi'}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button style={{ background: 'none', border: 'none', color: 'var(--color-accent)', cursor: 'pointer' }} onClick={() => startEditMerchant(m)}><Edit2 size={20} /></button>
                      <button style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer' }} onClick={() => handleDeleteMerchant(m.id)}><Trash2 size={20} /></button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* --- COURIERS TAB --- */}
        {activeTab === 'couriers' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>Kurye İstatistikleri</h3>
              <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => { setNewUserForm({...newUserForm, role: 'courier'}); setShowAddUser(!showAddUser); }}>
                {showAddUser ? 'Kapat' : '+ Yeni Kurye Ekle'}
              </button>
            </div>

            {showAddUser && newUserForm.role === 'courier' && (
              <div className="card animate-slide-up" style={{ padding: '16px', borderLeft: '4px solid var(--color-secondary)' }}>
                <h4 style={{ margin: '0 0 12px 0' }}>Yeni Kurye Oluştur</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <input type="text" className="input" placeholder="Kurye Adı Soyadı" value={newUserForm.name} onChange={e => setNewUserForm({...newUserForm, name: e.target.value})} />
                  <input type="text" className="input" placeholder="Kullanıcı ID (Örn: cour2)" value={newUserForm.id} onChange={e => setNewUserForm({...newUserForm, id: e.target.value})} />
                  <button className="btn btn-primary" style={{ marginTop: '8px' }} onClick={handleAddUser}>Oluştur ve Kaydet</button>
                </div>
              </div>
            )}

            {getCouriers().map(c => (
              <div key={c.id} className="card animate-slide-up" style={{ padding: '16px' }}>
                {editingUserId === c.id ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <input type="text" className="input" value={editUserForm.name} onChange={e => setEditUserForm({...editUserForm, name: e.target.value})} placeholder="Kurye Adı" />
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn btn-primary" onClick={saveEditUser}>Kaydet</button>
                      <button className="btn btn-secondary" onClick={() => setEditingUserId(null)}>İptal</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <h4 style={{ margin: 0 }}>{c.name}</h4>
                      <span style={{ fontSize: '0.8rem', padding: '4px 8px', borderRadius: '12px', background: c.isOnline ? 'rgba(11, 150, 137, 0.1)' : '#eee', color: c.isOnline ? 'var(--color-success)' : 'var(--color-text-muted)' }}>
                        {c.isOnline ? 'Çevrimiçi' : 'Çevrimdışı'}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 12px 0', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>ID: {c.id}</p>
                    <div style={{ background: '#f8f9fa', padding: '12px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Teslim Edilen Paket:</span>
                      <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--color-primary-dark)' }}>
                        {orders.filter(o => o.courierId === c.id && o.status === 'delivered').length}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
                      <button style={{ background: 'none', border: 'none', color: 'var(--color-accent)', cursor: 'pointer' }} onClick={() => startEditUser(c)}><Edit2 size={18} /></button>
                      <button style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer' }} onClick={() => handleDeleteUser(c.id)}><Trash2 size={18} /></button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        {/* --- ORDERS TAB --- */}
        {activeTab === 'orders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ margin: 0 }}>Tüm Siparişler (Müdahale)</h3>
            {orders.map(o => (
              <div key={o.id} className="card" style={{ padding: '16px', borderLeft: `4px solid ${o.status === 'delivered' ? 'var(--color-success)' : 'var(--color-warning)'}` }}>
                {editingOrderId === o.id ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <input type="number" className="input" value={editOrderForm.total} onChange={e => setEditOrderForm({...editOrderForm, total: Number(e.target.value)})} placeholder="Toplam Tutar (₺)" />
                    <input type="text" className="input" value={editOrderForm.dest} onChange={e => setEditOrderForm({...editOrderForm, dest: e.target.value})} placeholder="Teslimat Adresi" />
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn btn-primary" onClick={saveEditOrder}>Kaydet</button>
                      <button className="btn btn-secondary" onClick={() => setEditingOrderId(null)}>İptal</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ fontWeight: 'bold', color: 'var(--color-primary-dark)' }}>{o.id}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 600 }}>{o.total}₺</span>
                        <button style={{ background: 'none', border: 'none', color: 'var(--color-accent)', cursor: 'pointer', padding: 0 }} onClick={() => startEditOrder(o)}><Edit2 size={16} /></button>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.85rem', margin: '0 0 4px 0' }}>Bayi: <strong>{o.merchantName}</strong></p>
                    <p style={{ fontSize: '0.85rem', margin: '0 0 4px 0' }}>Adres: <strong>{o.dest}</strong></p>
                    <p style={{ fontSize: '0.85rem', margin: '0 0 12px 0', color: 'var(--color-text-muted)' }}>Durum: {(o.status || 'unknown').toUpperCase()}</p>
                    
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {o.status !== 'delivered' && (
                        <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem', color: 'var(--color-success)', borderColor: 'var(--color-success)' }} onClick={() => updateOrderStatus(o.id, 'delivered')}>
                          Teslim Edildi Yap
                        </button>
                      )}
                      <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem', color: 'var(--color-danger)', borderColor: 'var(--color-danger)' }} onClick={() => handleDeleteOrder(o.id)}>
                        İptal Et (Sil)
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
            {orders.length === 0 && <p style={{ color: 'var(--color-text-muted)' }}>Sistemde kayıtlı sipariş yok.</p>}
          </div>
        )}

      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card animate-scale" style={{ padding: '24px', maxWidth: '400px', width: '100%', textAlign: 'center' }}>
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-danger)', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 16px auto' }}>
              <Trash2 size={32} />
            </div>
            <h3 style={{ margin: '0 0 12px 0' }}>Dikkat</h3>
            <p style={{ margin: '0 0 24px 0', color: 'var(--color-text-muted)' }}>{deleteModal.message}</p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setDeleteModal({ isOpen: false, type: '', id: null, message: '' })}>İptal</button>
              <button className="btn" style={{ flex: 1, backgroundColor: 'var(--color-danger)', color: 'white' }} onClick={confirmDelete}>Evet, Sil</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
