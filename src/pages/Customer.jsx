import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Star, Clock, ShoppingCart, ArrowLeft, Plus, MapPin, CheckCircle, User, FileText, LogOut, XCircle, Heart, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function CustomerView() {
  const { merchants, placeOrder, currentUser, updateCustomerProfile, logout, orders, toggleFavorite, updateOrderStatus, rateOrder } = useApp();
  const navigate = useNavigate();
  
  const [view, setView] = useState('home'); // home, store, cart, tracking, profile
  const [activeMerchant, setActiveMerchant] = useState(null);
  const [cart, setCart] = useState([]);
  const [activeOrderId, setActiveOrderId] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all'); // all, yemek, market, favorites
  
  const [searchQuery, setSearchQuery] = useState('');
  const [newAddress, setNewAddress] = useState(currentUser?.address || '');

  const [paymentMethod, setPaymentMethod] = useState('Nakit');
  const [showPosModal, setShowPosModal] = useState(false);
  const [cardInfo, setCardInfo] = useState({ name: '', number: '', expiry: '', cvc: '' });
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [orderNote, setOrderNote] = useState('');
  const [addressDirections, setAddressDirections] = useState('');

  const [ratingData, setRatingData] = useState({ merchant: 5, courier: 5 });

  // Profile Edit & OTP States
  const [showEditModal, setShowEditModal] = useState(false);
  const [editField, setEditField] = useState(null); // 'name', 'phone', or 'email'
  const [editData, setEditData] = useState({ name: '', email: '', phone: '' });
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpTimer, setOtpTimer] = useState(60);

  React.useEffect(() => {
    let timer;
    if (showOtpModal && otpTimer > 0) {
      timer = setInterval(() => setOtpTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [showOtpModal, otpTimer]);

  const myOrderHistory = orders.filter(o => o.customerId === currentUser?.id);

  const handleEditProfileSubmit = (e) => {
    e.preventDefault();
    if (editField === 'email' || editField === 'phone') {
      // Sensitive data changed, require OTP
      setShowEditModal(false);
      setOtpCode('');
      setOtpTimer(60);
      setShowOtpModal(true);
    } else {
      // Only name changed
      updateCustomerProfile({ name: editData.name });
      setShowEditModal(false);
      alert('Profil adınız güncellendi.');
    }
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otpCode !== '1234') return alert('Hatalı doğrulama kodu! (Test: 1234)');
    
    updateCustomerProfile({ 
      name: editData.name, 
      email: editData.email, 
      phone: editData.phone 
    });
    setShowOtpModal(false);
    alert('Bilgileriniz güvenle güncellendi.');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const openStore = (merchant) => {
    setActiveMerchant(merchant);
    setCart([]); // simple logic: changing stores clears cart
    setView('store');
  };

  const addToCart = (product) => {
    setCart([...cart, product]);
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price, 0);

  const removeFromCart = (index) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    
    // Dynamic minimum price calculation
    const minPrice = activeMerchant?.menu?.length > 0 
      ? Math.min(...activeMerchant.menu.map(p => p.price))
      : 50; // fallback

    if (cartTotal < minPrice) {
      alert(`Minimum paket tutarı ${minPrice}₺ olmalıdır. Lütfen sepetinize ürün ekleyin.`);
      return;
    }

    completeOrder(paymentMethod);
  };

  const completeOrder = (method) => {
    const order = placeOrder(
      activeMerchant.id, 
      cart, 
      cartTotal, 
      currentUser?.address || 'Belirtilmemiş Adres', 
      method,
      orderNote,
      addressDirections
    );
    setCart([]);
    setOrderNote('');
    setAddressDirections('');
    setActiveOrderId(order.id);
    setView('tracking');
    
    // Simulate navigation/alert
    alert('Sipariş Verildi!');
  };

  // (Removed handlePosSubmit as it's no longer needed)

  // Find active tracking order
  const trackingOrder = orders.find(o => o.id === activeOrderId);

  const handleCancelOrder = () => {
    if (confirm('Siparişinizi iptal etmek istediğinize emin misiniz?')) {
      updateOrderStatus(trackingOrder.id, 'cancelled');
      alert('Siparişiniz iptal edildi.');
      setView('home');
    }
  };

  if (view === 'tracking' && trackingOrder) {
    return (
      <div className="animate-fade-in" style={{ backgroundColor: '#f0f4f8', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ background: 'var(--color-surface)', padding: '20px', display: 'flex', alignItems: 'center', boxShadow: 'var(--shadow-sm)', position: 'sticky', top: 0, zIndex: 10 }}>
          <button onClick={() => setView('home')} style={{ background: 'none', border: 'none', cursor: 'pointer', marginRight: '16px' }}>
            <ArrowLeft size={24} color="var(--color-text-main)" />
          </button>
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Sipariş Takibi</h2>
        </div>

        <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '32px 16px' }}>
            <div style={{ background: 'rgba(11, 150, 137, 0.1)', padding: '16px', borderRadius: '50%', marginBottom: '16px' }}>
              <CheckCircle size={48} color="var(--color-primary)" />
            </div>
            <h3 style={{ marginBottom: '8px' }}>Sipariş Alındı!</h3>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '16px' }}>{trackingOrder.merchantName}</p>
            
            <div style={{ width: '100%', background: '#eee', height: '8px', borderRadius: '4px', overflow: 'hidden', marginBottom: '8px' }}>
               <div style={{ 
                 height: '100%', 
                 background: 'var(--color-primary)', 
                 width: trackingOrder.status === 'delivered' ? '100%' : trackingOrder.status === 'en_route' ? '85%' : trackingOrder.status === 'picked_up' ? '70%' : trackingOrder.status === 'courier_accepted' ? '55%' : trackingOrder.status === 'ready' ? '40%' : trackingOrder.status === 'preparing' ? '20%' : '10%',
                 transition: 'width 0.5s ease'
               }}></div>
            </div>
            
            <h4 style={{ color: 'var(--color-primary-dark)' }}>
              {trackingOrder.status === 'pending' && 'Bayi Onayı Bekleniyor'}
              {trackingOrder.status === 'preparing' && 'Siparişiniz Hazırlanıyor'}
              {trackingOrder.status === 'ready' && 'Kurye Bekleniyor'}
              {trackingOrder.status === 'courier_accepted' && 'Kurye Şubeye Gidiyor'}
              {trackingOrder.status === 'picked_up' && 'Kurye Paketi Teslim Aldı'}
              {trackingOrder.status === 'en_route' && 'Sipariş Yolda (Teslimata Çıktı)'}
              {trackingOrder.status === 'delivered' && 'Teslim Edildi'}
              {trackingOrder.status === 'cancelled' && 'Sipariş İptal Edildi'}
            </h4>
          </div>

          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button className="btn" onClick={() => setView('home')}>Ana Sayfaya Dön</button>
            {trackingOrder.status === 'pending' && (
              <button 
                className="btn btn-secondary" 
                style={{ color: 'var(--color-danger)', borderColor: 'var(--color-danger)' }} 
                onClick={handleCancelOrder}
              >
                Siparişi İptal Et
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'cart') {
    return (
      <div className="animate-fade-in" style={{ backgroundColor: '#f0f4f8', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ background: 'var(--color-surface)', padding: '20px', display: 'flex', alignItems: 'center', boxShadow: 'var(--shadow-sm)', position: 'sticky', top: 0, zIndex: 10 }}>
          <button onClick={() => setView('store')} style={{ background: 'none', border: 'none', cursor: 'pointer', marginRight: '16px' }}>
            <ArrowLeft size={24} color="var(--color-text-main)" />
          </button>
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Sepetim</h2>
        </div>

        <div style={{ padding: '20px', flex: 1 }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--color-text-muted)' }}>
              <ShoppingCart size={48} style={{ opacity: 0.5, marginBottom: '16px' }} />
              <p>Sepetiniz şu an boş.</p>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                {cart.map((item, idx) => (
                  <div key={idx} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px' }}>
                    <div>
                      <h4 style={{ margin: 0 }}>{item.name}</h4>
                      <p style={{ margin: 0, fontSize: '0.85rem' }}>1 adet</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontWeight: 'bold' }}>{item.price}₺</span>
                      <button 
                        style={{ background: 'var(--color-danger)', border: 'none', color: 'white', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                        onClick={() => removeFromCart(idx)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="card" style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span>Ara Toplam</span>
                  <span>{cartTotal}₺</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', color: 'var(--color-success)' }}>
                  <span>Teslimat Ücreti</span>
                  <span>Ücretsiz</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #eee', paddingTop: '16px', fontWeight: 'bold', fontSize: '1.2rem' }}>
                  <span>Toplam</span>
                  <span style={{ color: 'var(--color-primary-dark)' }}>{cartTotal}₺</span>
                </div>
              </div>

              <div className="card" style={{ marginBottom: '24px' }}>
                <h4 style={{ margin: '0 0 12px 0' }}>Sipariş Notu <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', fontWeight: 'normal' }}>(İsteğe bağlı)</span></h4>
                <div className="input-group">
                  <textarea className="input-field" rows="2" placeholder="Örn: Zili çalmayın, bebek uyuyor..." value={orderNote} onChange={(e) => setOrderNote(e.target.value)}></textarea>
                </div>
                
                <h4 style={{ margin: '0 0 12px 0' }}>Adres Tarifi <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', fontWeight: 'normal' }}>(İsteğe bağlı)</span></h4>
                <div className="input-group">
                  <textarea className="input-field" rows="2" placeholder="Örn: Mavi renkli binanın 3. katı..." value={addressDirections} onChange={(e) => setAddressDirections(e.target.value)}></textarea>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                 <button className="btn" style={{ flex: 1, border: '1px solid var(--color-primary)', color: paymentMethod === 'Nakit' ? 'white' : 'var(--color-primary)', backgroundColor: paymentMethod === 'Nakit' ? 'var(--color-primary)' : 'transparent' }} onClick={() => setPaymentMethod('Nakit')}>Kapıda Nakit</button>
                 <button className="btn" style={{ flex: 1, border: '1px solid var(--color-accent)', color: paymentMethod === 'Kredi Kartı (Kapıda)' ? 'white' : 'var(--color-accent)', backgroundColor: paymentMethod === 'Kredi Kartı (Kapıda)' ? 'var(--color-accent)' : 'transparent' }} onClick={() => setPaymentMethod('Kredi Kartı (Kapıda)')}>Kapıda Kredi Kartı</button>
              </div>
              <button className="btn btn-primary" style={{ width: '100%', marginTop: '16px', padding: '16px' }} onClick={handleCheckout}>
                Siparişi Onayla ({cartTotal}₺)
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  if (view === 'store' && activeMerchant) {
    return (
      <div className="animate-fade-in" style={{ backgroundColor: '#f0f4f8', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ background: 'var(--color-primary-dark)', padding: '20px', color: 'white', position: 'sticky', top: 0, zIndex: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
             <button onClick={() => setView('home')} style={{ background: 'none', border: 'none', cursor: 'pointer', marginRight: '16px' }}>
               <ArrowLeft size={24} color="white" />
             </button>
             <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{activeMerchant.name}</h2>
          </div>
          <div style={{ display: 'flex', gap: '16px', fontSize: '0.85rem', opacity: 0.9, marginBottom: '8px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Star size={14} fill="white" /> {activeMerchant.rating}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={14} /> {activeMerchant.time}</span>
            <span>Min. {activeMerchant.menu?.length > 0 ? Math.min(...activeMerchant.menu.map(p => p.price)) : 50}₺</span>
          </div>
          <div style={{ fontSize: '0.85rem', opacity: 0.8, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <MapPin size={14} /> {activeMerchant.address || 'Adres bilgisi yok'}
          </div>
        </div>

        <div style={{ padding: '20px', flex: 1, paddingBottom: '100px' }}>
          <h3 style={{ marginBottom: '16px' }}>Popüler Ürünler</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {(activeMerchant.menu || []).map(p => (
              <div key={p.id} className="card" style={{ display: 'flex', padding: '16px', gap: '16px' }}>
                <div style={{ flex: 1 }}>
                  <h4 style={{ margin: '0 0 4px 0' }}>{p.name}</h4>
                  <p style={{ fontSize: '0.8rem', margin: '0 0 8px 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.desc}</p>
                  <span style={{ fontWeight: 'bold', color: 'var(--color-primary-dark)' }}>{p.price}₺</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                  <div style={{ width: '80px', height: '80px', borderRadius: '8px', background: 'var(--color-background)' }}></div>
                  <button className="btn btn-primary" style={{ padding: '6px', borderRadius: '8px', marginTop: '-12px' }} onClick={() => addToCart(p)}>
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating Cart Button */}
        {cart.length > 0 && (
          <div style={{ position: 'fixed', bottom: '24px', left: '24px', right: '24px', zIndex: 20 }}>
            <button className="btn btn-primary" style={{ width: '100%', padding: '16px', display: 'flex', justifyContent: 'space-between', boxShadow: 'var(--shadow-lg)' }} onClick={() => setView('cart')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ background: 'rgba(0,0,0,0.2)', padding: '2px 8px', borderRadius: '12px' }}>{cart.length}</span>
                <span>Sepeti Görüntüle</span>
              </div>
              <span style={{ fontWeight: 'bold' }}>{cartTotal}₺</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  if (view === 'profile') {
    return (
      <div className="animate-fade-in" style={{ backgroundColor: '#f0f4f8', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ background: 'var(--color-surface)', padding: '20px', display: 'flex', alignItems: 'center', boxShadow: 'var(--shadow-sm)', position: 'sticky', top: 0, zIndex: 10 }}>
          <button onClick={() => setView('home')} style={{ background: 'none', border: 'none', cursor: 'pointer', marginRight: '16px' }}>
            <ArrowLeft size={24} color="var(--color-text-main)" />
          </button>
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Profilim</h2>
        </div>

        <div style={{ padding: '20px', flex: 1 }}>
          <div className="card" style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <div style={{ background: 'var(--color-background)', padding: '16px', borderRadius: '50%' }}>
                <User size={32} color="var(--color-text-muted)" />
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: 0 }}>{currentUser?.name}</h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{currentUser?.phone} {currentUser?.email ? `• ${currentUser?.email}` : ''}</p>
              </div>
            </div>

            <h3 style={{ marginBottom: '16px' }}>Kişisel Bilgiler</h3>
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              <div className="input-group">
                <label className="input-label">Ad Soyad</label>
                <input type="text" className="input-field" value={currentUser?.name || ''} readOnly style={{ background: '#f5f5f5', color: '#666' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="input-group">
                  <label className="input-label">Telefon Numarası</label>
                  <input type="tel" className="input-field" value={currentUser?.phone || ''} readOnly style={{ background: '#f5f5f5', color: '#666' }} />
                </div>
                <div className="input-group">
                  <label className="input-label">E-Posta</label>
                  <input type="email" className="input-field" value={currentUser?.email || ''} readOnly style={{ background: '#f5f5f5', color: '#666' }} />
                </div>
              </div>
              <button 
                className="btn btn-secondary" 
                style={{ width: '100%', fontSize: '0.85rem' }}
                onClick={() => {
                  setEditData({ name: currentUser?.name || '', email: currentUser?.email || '', phone: currentUser?.phone || '' });
                  setEditField(null); // reset edit selection
                  setShowEditModal(true);
                }}
              >
                Bilgilerimi Değiştirmek İstiyorum
              </button>
            </div>

            <h3 style={{ marginBottom: '16px' }}>Kayıtlı Adresiniz</h3>
            <div className="card" style={{ marginBottom: '24px' }}>
              <div className="input-group">
                <textarea 
                  className="input-field" 
                  rows="3" 
                  value={newAddress} 
                  onChange={(e) => setNewAddress(e.target.value)}
                />
              </div>
              <button 
                className="btn btn-secondary" 
                style={{ width: '100%', marginTop: '12px' }}
                onClick={() => {
                  updateCustomerProfile({ address: newAddress });
                  alert('Adres Güncellendi!');
                }}
              >
                Adresi Kaydet
              </button>
            </div>

            <h3 style={{ marginBottom: '16px' }}>Güvenlik Ayarları</h3>
            <div className="card" style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '1rem' }}>Sms ile İki Adımlı Doğrulama</h4>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Farklı cihazlardan girişte SMS kodu ister.</p>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={currentUser?.is2FAEnabled || false} 
                  onChange={(e) => {
                    updateCustomerProfile({ is2FAEnabled: e.target.checked });
                    alert(e.target.checked ? "İki adımlı doğrulama (2FA) Açıldı. Güvendesiniz!" : "İki adımlı doğrulama Kapandı.");
                  }}
                  style={{ width: '20px', height: '20px', accentColor: 'var(--color-primary)' }} 
                />
              </label>
            </div>

            <h3 style={{ marginBottom: '16px' }}>Geçmiş Siparişlerim</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {myOrderHistory.length === 0 && <p style={{ color: 'var(--color-text-muted)' }}>Henüz sipariş vermediniz.</p>}
              {myOrderHistory.map(order => (
                <div key={order.id} className="card" style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 600 }}>{order.merchantName}</span>
                    <span style={{ fontWeight: 'bold', color: 'var(--color-primary-dark)' }}>{order.total}₺</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', margin: '0 0 8px 0' }}>
                    {order.id} • {order.items.length} Ürün
                  </p>
                  
                  {order.status === 'delivered' && !order.isRated && activeOrderId === `rate-${order.id}` && (
                    <div style={{ background: '#f8f9fa', padding: '16px', borderRadius: '8px', marginBottom: '12px', border: '1px solid var(--color-primary-light)' }}>
                      <h5 style={{ margin: '0 0 12px 0' }}>Siparişi Değerlendir</h5>
                      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                        {[1,2,3,4,5].map(star => (
                          <Star key={star} size={24} fill={ratingData.merchant >= star ? 'var(--color-warning)' : 'transparent'} color={ratingData.merchant >= star ? 'var(--color-warning)' : 'var(--color-text-muted)'} style={{ cursor: 'pointer' }} onClick={() => setRatingData({...ratingData, merchant: star})} />
                        ))}
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-primary" style={{ flex: 1, padding: '8px', fontSize: '0.85rem' }} onClick={() => { rateOrder(order.id, ratingData.merchant, 5); setActiveOrderId(null); }}>Gönder</button>
                        <button className="btn btn-secondary" style={{ flex: 1, padding: '8px', fontSize: '0.85rem' }} onClick={() => setActiveOrderId(null)}>İptal</button>
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', padding: '4px 8px', borderRadius: '12px', background: order.status === 'delivered' ? 'rgba(11, 150, 137, 0.1)' : '#eee', color: order.status === 'delivered' ? 'var(--color-success)' : 'var(--color-text-main)' }}>
                      {order.status === 'delivered' ? 'Teslim Edildi' : order.status === 'cancelled' ? 'İptal Edildi' : 'Devam Ediyor'}
                    </span>
                    
                    {order.status === 'delivered' && !order.isRated && activeOrderId !== `rate-${order.id}` && (
                      <button onClick={() => { setActiveOrderId(`rate-${order.id}`); setRatingData({ merchant: 5, courier: 5 }); }} style={{ background: 'none', border: '1px solid var(--color-warning)', color: 'var(--color-warning)', padding: '4px 12px', borderRadius: '12px', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}>Puanla</button>
                    )}
                    {order.status === 'delivered' && order.isRated && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-warning)', fontWeight: 'bold' }}>Değerlendirildi ✓</span>
                    )}
                    {order.status !== 'delivered' && order.status !== 'cancelled' && (
                      <button onClick={() => { setActiveOrderId(order.id); setView('tracking'); }} style={{ background: 'none', border: 'none', color: 'var(--color-accent)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer' }}>Takip Et</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Edit Profile Modal */}
        {showEditModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="card animate-scale" style={{ width: '90%', maxWidth: '400px', padding: '24px' }}>
              <h3 style={{ marginTop: 0, marginBottom: '16px' }}>Kişisel Bilgileri Düzenle</h3>
              
              {!editField ? (
                <div>
                  <p style={{ fontSize: '0.9rem', marginBottom: '16px' }}>Hangi bilginizi değiştirmek istiyorsunuz?</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={() => setEditField('name')}>İsmimi Değiştir</button>
                    <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={() => setEditField('phone')}>Telefon Numaramı Değiştir</button>
                    <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={() => setEditField('email')}>E-Posta Adresimi Değiştir</button>
                  </div>
                  <button type="button" className="btn" style={{ width: '100%', marginTop: '16px', background: 'none', color: 'var(--color-text-muted)' }} onClick={() => setShowEditModal(false)}>İptal</button>
                </div>
              ) : (
                <form onSubmit={handleEditProfileSubmit}>
                  {editField === 'name' && (
                    <div className="input-group">
                      <label className="input-label">Yeni Ad Soyad</label>
                      <input type="text" className="input-field" value={editData.name} onChange={e => setEditData({...editData, name: e.target.value})} required />
                    </div>
                  )}
                  {editField === 'phone' && (
                    <div className="input-group">
                      <label className="input-label">Yeni Telefon</label>
                      <input type="tel" className="input-field" value={editData.phone} onChange={e => setEditData({...editData, phone: e.target.value})} required />
                      <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '8px' }}>Güvenlik amacıyla SMS onayı istenecektir.</p>
                    </div>
                  )}
                  {editField === 'email' && (
                    <div className="input-group">
                      <label className="input-label">Yeni E-Posta</label>
                      <input type="email" className="input-field" value={editData.email} onChange={e => setEditData({...editData, email: e.target.value})} required />
                      <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '8px' }}>Güvenlik amacıyla E-Posta onayı istenecektir.</p>
                    </div>
                  )}
                  
                  <div style={{ display: 'flex', gap: '8px', marginTop: '24px' }}>
                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Devam Et</button>
                    <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setEditField(null)}>Geri Dön</button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* OTP Modal */}
        {showOtpModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="card animate-scale" style={{ width: '90%', maxWidth: '340px', padding: '24px', textAlign: 'center' }}>
              <h3 style={{ marginTop: 0, marginBottom: '8px' }}>Güvenlik Onayı</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '24px' }}>İletişim bilgilerini değiştirmek için cihazınıza gönderilen kodu girin.</p>
              
              <form onSubmit={handleVerifyOtp}>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="0000" 
                  maxLength={4}
                  value={otpCode}
                  onChange={e => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                  style={{ fontSize: '1.5rem', letterSpacing: '8px', textAlign: 'center', marginBottom: '16px' }}
                />
                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }} disabled={otpCode.length < 4}>Kodu Onayla</button>
              </form>
              
              <div style={{ marginTop: '16px', fontSize: '0.85rem' }}>
                {otpTimer > 0 
                  ? <span style={{ color: 'var(--color-text-muted)' }}>Yeni kod: {otpTimer}s</span> 
                  : <button style={{ background: 'none', border: 'none', color: 'var(--color-primary-dark)', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setOtpTimer(60)}>Kodu Tekrar Gönder</button>}
              </div>
              <button type="button" style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', marginTop: '16px', cursor: 'pointer', fontSize: '0.85rem' }} onClick={() => setShowOtpModal(false)}>İptal</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Filter Merchants by Search Note: also search tags
  const filteredMerchants = (merchants || []).filter(m => {
    const mTags = m.tags || [];
    const matchesSearch = m.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          mTags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (!matchesSearch) return false;
    
    if (activeCategory === 'yemek') return m.category === 'yemek';
    if (activeCategory === 'market') return m.category === 'market';
    if (activeCategory === 'favorites') return currentUser?.favorites?.includes(m.id);
    return true; // 'all'
  });

  // view === 'home'
  return (
    <div className="animate-fade-in" style={{ backgroundColor: '#f0f4f8', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Top Bar Location & Auth */}
      <div style={{ background: 'var(--color-surface)', padding: '20px', borderBottom: '1px solid rgba(0,0,0,0.05)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-main)', fontWeight: 600 }}>Hoşgeldin, {currentUser?.name}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-primary-dark)', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem' }} onClick={() => setView('profile')}>
               <MapPin size={14} /> <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '200px' }}>{currentUser?.address}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={() => setView('profile')} style={{ background: 'none', border: 'none', color: 'var(--color-accent)', fontWeight: 600, cursor: 'pointer' }}><User size={20}/></button>
            <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: 'var(--color-danger)', fontWeight: 600, cursor: 'pointer' }}><LogOut size={20}/></button>
          </div>
        </div>

        {/* Search */}
        <div style={{ position: 'relative' }}>
          <Search size={20} color="var(--color-text-muted)" style={{ position: 'absolute', left: '16px', top: '14px' }} />
          <input 
            type="text" 
            className="input-field" 
            placeholder="Restoran veya ürün ara..." 
            style={{ width: '100%', paddingLeft: '48px', borderRadius: 'var(--radius-full)' }} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div style={{ padding: '0 20px', display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '12px', marginTop: '12px' }} className="hide-scrollbar">
        <button className={`btn ${activeCategory === 'all' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '8px 16px', borderRadius: '20px', whiteSpace: 'nowrap' }} onClick={() => setActiveCategory('all')}>Tümü</button>
        <button className={`btn ${activeCategory === 'yemek' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '8px 16px', borderRadius: '20px', whiteSpace: 'nowrap' }} onClick={() => setActiveCategory('yemek')}>Yemek</button>
        <button className={`btn ${activeCategory === 'market' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '8px 16px', borderRadius: '20px', whiteSpace: 'nowrap' }} onClick={() => setActiveCategory('market')}>Market</button>
        <button className={`btn ${activeCategory === 'favorites' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '8px 16px', borderRadius: '20px', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '4px' }} onClick={() => setActiveCategory('favorites')}>
          <Heart size={14} fill={activeCategory === 'favorites' ? 'white' : 'transparent'} /> Favorilerim
        </button>
      </div>

      <div style={{ padding: '20px', flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0 }}>
            {activeCategory === 'favorites' ? 'Favori İşletmeleriniz' : 'Yakındaki İşletmeler'}
          </h3>
          {activeOrderId && (
             <button onClick={() => setView('tracking')} style={{ background: 'none', border: 'none', color: 'var(--color-accent)', fontWeight: 'bold', fontSize: '0.85rem', cursor: 'pointer' }}>Siparişi İzle</button>
          )}
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredMerchants.length === 0 && <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', marginTop: '20px' }}>Sonuç bulunamadı.</p>}
          {filteredMerchants.map(m => (
            <div key={m.id} className="card" style={{ padding: 0, overflow: 'hidden', cursor: 'pointer' }} onClick={() => openStore(m)}>
              <div style={{ height: '140px', background: m.image?.startsWith('http') ? `url(${m.image}) center/cover` : m.image, position: 'relative' }}>
                <div style={{ position: 'absolute', bottom: '12px', right: '12px', background: 'var(--color-surface)', padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={14} /> {m.time}</span>
                  <span style={{ background: 'rgba(0,0,0,0.1)', padding: '2px 6px', borderRadius: '4px' }}>Min. {m.menu?.length > 0 ? Math.min(...m.menu.map(p => p.price)) : 50}₺</span>
                </div>
              </div>
              <div style={{ padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '1.1rem' }}>{m.name}</h4>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={12} /> {m.address || 'Adres belirtilmemiş'}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-accent)', fontWeight: 600, fontSize: '0.9rem' }}>
                      <Star size={16} fill="var(--color-accent)" /> {m.rating} ({m.ratingCount || 0})
                    </div>
                    <button 
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(m.id); }}
                    >
                      <Heart size={20} color="var(--color-danger)" fill={currentUser?.favorites?.includes(m.id) ? 'var(--color-danger)' : 'transparent'} />
                    </button>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {(m.tags || []).map(tag => (
                    <span key={tag} style={{ background: 'var(--color-background)', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
