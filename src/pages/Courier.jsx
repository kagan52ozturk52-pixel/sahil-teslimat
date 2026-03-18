import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Navigation, CheckCircle2, Phone, Power, LogOut, PackageSearch, Bike, ChevronDown, ChevronUp, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function CourierView() {
  const { currentUser, logout, orders, updateOrderStatus, updateUser } = useApp();
  const navigate = useNavigate();

  const [isOnline, setIsOnline] = useState(currentUser?.isOnline ?? true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Find orders associated with this courier
  const myActiveOrders = orders.filter(o => o.courierId === currentUser?.id && ['courier_accepted', 'en_route'].includes(o.status));
  
  // Find available orders logic: ready for pickup, no courier assigned
  const availableOrders = orders.filter(o => o.status === 'ready' && !o.courierId);

  const acceptOrder = (orderId) => {
    updateOrderStatus(orderId, 'courier_accepted', currentUser?.id);
  };

  const pickupOrder = (orderId) => {
    updateOrderStatus(orderId, 'en_route', currentUser?.id);
  };

  const deliverOrder = (orderId) => {
    updateOrderStatus(orderId, 'delivered', currentUser?.id);
    alert('Sipariş başarıyla müşteriye teslim edildi!');
  };

  return (
    <div className="animate-fade-in" style={{ backgroundColor: '#f0f4f8', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Header */}
      <div style={{ background: isOnline ? 'var(--color-secondary)' : 'var(--color-text-muted)', color: 'white', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'background 0.3s', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}><LogOut size={24} /></button>
          <div>
            <h2 style={{ fontSize: '1.1rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              Kurye: {currentUser?.name}
              <span style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: '12px' }}>
                <Star size={14} fill="currentColor" /> {currentUser?.rating || 5} ({currentUser?.ratingCount || 0})
              </span>
            </h2>
            <p style={{ margin: 0, fontSize: '0.85rem', opacity: 0.9 }}>
              {isOnline ? 'Sipariş Almaya Hazır' : 'Şu an Çevrimdışı'}
            </p>
          </div>
        </div>
        <button 
          onClick={() => {
            const newState = !isOnline;
            setIsOnline(newState);
            updateUser(currentUser.id, { isOnline: newState });
          }}
          style={{ 
            background: 'white', 
            border: 'none', 
            borderRadius: '50%', 
            width: '40px', 
            height: '40px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            color: isOnline ? 'var(--color-secondary)' : 'var(--color-text-muted)',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <Power size={20} />
        </button>
      </div>

      <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* State: Active Orders Being Delivered */}
        {myActiveOrders.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '1.1rem', color: 'var(--color-primary-dark)' }}>Aktif Taşıdığım Paketler ({myActiveOrders.length})</h3>
            
            {myActiveOrders.map(activeOrder => (
              <div key={activeOrder.id} className="card animate-slide-up" style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ borderBottom: '1px solid #eee', paddingBottom: '16px', marginBottom: '16px' }}>
                   <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                     {activeOrder.status === 'courier_accepted' ? 'Şubeye Gidiliyor' : 'Müşteriye Teslimata Gidiliyor'}
                   </span>
                   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                     <h2 style={{ margin: 0, color: 'var(--color-primary-dark)' }}>{activeOrder.id}</h2>
                     <span style={{ fontSize: '0.85rem', background: activeOrder.paymentMethod === 'Kredi Kartı' ? 'rgba(233, 30, 99, 0.1)' : '#eee', color: activeOrder.paymentMethod === 'Kredi Kartı' ? 'var(--color-accent)' : '#555', padding: '4px 12px', borderRadius: '16px', fontWeight: 'bold' }}>
                       {activeOrder.paymentMethod || 'Nakit'}
                     </span>
                   </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '16px' }}>
                  <div style={{ background: 'rgba(11, 150, 137, 0.1)', padding: '8px', borderRadius: '50%' }}>
                    <MapPin size={24} color="var(--color-primary)" />
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 4px 0' }}>Alınan Yer: {activeOrder.merchantName}</h4>
                    <p style={{ margin: 0, fontSize: '0.9rem' }}>
                      {activeOrder.customerId === 'guest' ? (
                        <span style={{ color: 'var(--color-accent)', fontWeight: 'bold' }}>Özel Kurye Talebi <br/></span>
                      ) : null}
                      Teslimat Adresi: <br/><strong>{activeOrder.dest}</strong>
                      {activeOrder.addressDirections && (
                        <span style={{ display: 'block', marginTop: '4px', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                          Tarif: {activeOrder.addressDirections}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div style={{ background: '#f8f9fa', padding: '12px', borderRadius: '12px', marginBottom: '16px' }}>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '0.9rem' }}>Müşteri Notu:</h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', fontStyle: 'italic', color: 'var(--color-text-main)' }}>
                    {activeOrder.orderNote || 'Not belirtilmemiş.'}
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <button 
                    className="btn btn-secondary" 
                    style={{ padding: '12px' }}
                    onClick={() => {
                      const query = encodeURIComponent(activeOrder.dest);
                      window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
                    }}
                  >
                    <Navigation size={18} style={{ marginRight: '4px' }}/> Yol Tarifi
                  </button>
                  <button 
                    className="btn btn-secondary" 
                    style={{ padding: '12px', borderColor: 'var(--color-success)', color: 'var(--color-success)' }}
                    onClick={() => {
                      if (activeOrder.customerPhone) {
                        window.location.href = `tel:${activeOrder.customerPhone}`;
                      } else {
                        alert('Müşteri telefon numarası bulunamadı.');
                      }
                    }}
                  >
                    <Phone size={18} style={{ marginRight: '4px' }}/> Ara
                  </button>
                </div>
                
                {activeOrder.status === 'courier_accepted' ? (
                  <button 
                    className="btn btn-primary" 
                    style={{ width: '100%', marginTop: '12px', padding: '14px' }}
                    onClick={() => pickupOrder(activeOrder.id)}
                  >
                    <PackageSearch size={20} /> Paketi Şubeden Teslim Aldım
                  </button>
                ) : (
                  <button 
                    className="btn btn-primary" 
                    style={{ width: '100%', marginTop: '12px', padding: '14px', background: 'var(--color-success)' }}
                    onClick={() => deliverOrder(activeOrder.id)}
                  >
                    <CheckCircle2 size={20} /> Müşteriye Teslim Ettim
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* State: Finding Orders */}
        {!isOnline ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', minHeight: '300px' }}>
            <Power size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
            <p>Sipariş almak için çevrimiçi olun.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ marginBottom: '8px', fontSize: '1.1rem' }}>Yeni Teslime Hazır Paketler</h3>
            
            {availableOrders.length === 0 ? (
               <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 0' }}>
                 <div className="animate-spin" style={{ width: '30px', height: '30px', border: '3px solid #eee', borderTopColor: 'var(--color-primary)', borderRadius: '50%', marginBottom: '16px', animation: 'spin 1s linear infinite' }}></div>
                 <style dangerouslySetInnerHTML={{__html: `\n@keyframes spin { 100% { transform: rotate(360deg); } }\n`}} />
                 <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Yeni paket bekleniyor...</p>
               </div>
            ) : (
              availableOrders.map(order => (
                <div key={order.id} className="card animate-slide-up" style={{ padding: '20px', borderLeft: '4px solid var(--color-success)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: 'bold', color: 'var(--color-primary-dark)' }}>{order.id}</span>
                      <span style={{ fontSize: '0.75rem', background: order.paymentMethod === 'Kredi Kartı' ? 'rgba(233, 30, 99, 0.1)' : '#eee', color: order.paymentMethod === 'Kredi Kartı' ? 'var(--color-accent)' : '#555', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>
                        {order.paymentMethod || 'Nakit'}
                      </span>
                    </div>
                    <span style={{ background: 'var(--color-background)', padding: '2px 8px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600 }}>1.2 km</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-accent)' }}></div>
                      <span style={{ fontWeight: 600 }}>
                        {order.merchantName} {order.customerId === 'guest' ? <span style={{ color: 'var(--color-accent)', fontSize: '0.8rem' }}>(Özel Talep)</span> : ''}
                      </span>
                    </div>
                    <div style={{ borderLeft: '2px dashed #eee', height: '12px', marginLeft: '3px' }}></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-success)' }}></div>
                      <span>{order.dest}</span>
                    </div>
                  </div>

                  {/* Expandable Order Details Toggle */}
                  <div 
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8f9fa', padding: '8px 12px', borderRadius: '8px', marginBottom: '16px', cursor: 'pointer' }}
                    onClick={() => setExpandedOrderId(expandedOrderId === order.id ? null : order.id)}
                  >
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>Paket İçeriği Görüntüle</span>
                    {expandedOrderId === order.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>

                  {/* Expanded Content */}
                  {expandedOrderId === order.id && (
                     <div style={{ background: 'white', border: '1px solid #eee', padding: '12px', borderRadius: '8px', marginBottom: '16px' }}>
                        <h4 style={{ margin: '0 0 8px 0', fontSize: '0.85rem', color: 'var(--color-primary-dark)' }}>Ürünler:</h4>
                        <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '0.85rem', color: 'var(--color-text-main)' }}>
                          {order.items.map((item, idx) => (
                            <li key={idx} style={{ marginBottom: '4px' }}>1x {item.name}</li>
                          ))}
                        </ul>
                        <div style={{ marginTop: '8px', borderTop: '1px solid #eee', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '0.9rem' }}>
                           <span>Paket Tutarı:</span>
                           <span>{order.total}₺</span>
                        </div>
                     </div>
                  )}

                  <button className="btn btn-primary" style={{ width: '100%', padding: '14px' }} onClick={() => acceptOrder(order.id)}>
                    <Bike size={20}/> Siparişi Üstlen (Kabul Et)
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
