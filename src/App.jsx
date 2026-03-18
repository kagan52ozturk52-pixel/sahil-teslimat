import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import { Store, ShoppingBag, Bike, ChevronRight } from 'lucide-react';
import { useApp } from './context/AppContext';
import './index.css';

import CustomerView from './pages/Customer';
import MerchantView from './pages/Merchant';
import CourierView from './pages/Courier';
import AdminView from './pages/Admin';

// -- Splash Screen --
function SplashScreen() {
  return (
    <div className="animate-fade-in" style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'linear-gradient(135deg, var(--color-primary-dark) 0%, var(--color-primary) 100%)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      zIndex: 9999, color: 'white'
    }}>
      <div className="animate-scale" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ background: 'rgba(255,255,255,0.2)', padding: '24px', borderRadius: '50%', marginBottom: '24px' }}>
          <Store size={64} color="white" />
        </div>
        <h1 style={{ fontSize: '3rem', margin: 0, letterSpacing: '1px', textShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>Sahil Teslimat</h1>
        <div style={{ width: '40px', height: '4px', background: 'var(--color-accent)', borderRadius: '2px', marginTop: '16px' }}></div>
      </div>
    </div>
  );
}

// -- Landing Page (Unified Login Form) --
function LoginForm() {
  const { login } = useApp();
  const navigate = useNavigate();
  
  const [credential, setCredential] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [loginType, setLoginType] = useState('customer'); // customer, merchant, courier, admin

  const [regData, setRegData] = useState({ name: '', phone: '', email: '', password: '' });
  const { addUser, confirm2FALogin } = useApp();

  // OTP State
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpTimer, setOtpTimer] = useState(60);
  const [pendingUser, setPendingUser] = useState(null);
  const [isOtpForLogin, setIsOtpForLogin] = useState(false);

  React.useEffect(() => {
    let timer;
    if (showOtpModal && otpTimer > 0) {
      timer = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [showOtpModal, otpTimer]);

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    
    if(!credential) {
      setError('Lütfen kullanıcı adı, e-posta veya telefonunuzu girin.');
      return;
    }

    setIsLoading(true);
    
    // Simulate network delay for realism
    setTimeout(() => {
      // Pass null for expectedRole to allow ANY user to log in from this unified form
      const result = login(credential, password, null);
      setIsLoading(false);
      
      if (result.success && result.requires2FA) {
        // 2FA Needed
        setPendingUser(result.userPending);
        setIsOtpForLogin(true);
        setOtpCode('');
        setOtpTimer(60);
        setShowOtpModal(true);
        return;
      }

      if (result.success) {
        if (result.role === 'customer') navigate('/customer');
        else if (result.role === 'merchant') navigate('/merchant');
        else if (result.role === 'courier') navigate('/courier');
        else if (result.role === 'admin') navigate('/admin');
      } else {
        setError(result.message);
      }
    }, 600);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (!regData.name || !regData.phone || !regData.password) {
      setError('Lütfen zorunlu alanları (Ad, Telefon, Şifre) doldurun.');
      return;
    }

    setIsLoading(true);
    
    setTimeout(() => {
      setIsLoading(false);
      setIsOtpForLogin(false);
      setOtpCode('');
      setOtpTimer(60);
      setShowOtpModal(true);
    }, 800);
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (!otpCode || otpCode.length < 4) {
      setError('Lütfen 4 haneli kodu girin. (Test için: 1234)');
      return;
    }
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      
      if (otpCode === '1234') { 
        setShowOtpModal(false);

        if (isOtpForLogin) {
          const res = confirm2FALogin(pendingUser);
          if (res.success) {
            navigate(`/${res.role}`);
          }
        } else {
          // Finish Registration
          const newUserId = 'c' + Date.now().toString().slice(-4);
          const newUser = {
            id: newUserId,
            role: 'customer',
            name: regData.name,
            phone: regData.phone,
            email: regData.email,
            password: regData.password, 
            address: 'Adres belirtilmemiş',
            favorites: [],
            is2FAEnabled: false,
            last2FALoginDate: null,
            last2FADevice: null
          };
          addUser(newUser);
          const res = confirm2FALogin(newUser);
          if (res.success) navigate('/customer');
        }
      } else {
        setError('Hatalı doğrulama kodu!');
      }
    }, 600);
  };

  return (
    <div className="animate-fade-in" style={{ 
      flex: 1, 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center',
      justifyContent: 'center',
      padding: '32px 24px',
      background: 'linear-gradient(135deg, var(--color-background) 0%, #e0f2f1 100%)',
      minHeight: '100vh'
    }}>
      <div className="card animate-slide-up" style={{ width: '100%', maxWidth: '400px', padding: '32px 24px', textAlign: 'center', boxShadow: '0 20px 40px rgba(0,0,0,0.08)' }}>
        <div style={{ background: 'rgba(11, 150, 137, 0.1)', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 16px auto' }}>
          <Store size={32} color="var(--color-primary)" />
        </div>
        
        <h1 className="gradient-text" style={{ fontSize: '2rem', marginBottom: '8px' }}>
          Sahil Teslimat
        </h1>
        <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginBottom: '32px' }}>
          {isRegistering ? 'Hemen kaydolun ve sipariş verin.' : 'Hoş geldiniz, devam etmek için giriş yapın.'}
        </p>
        
        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-danger)', padding: '12px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '24px', textAlign: 'left', borderLeft: '4px solid var(--color-danger)' }}>
            {error}
          </div>
        )}

        {isRegistering ? (
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'center' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-primary-dark)', marginBottom: '8px' }}>Ad Soyad *</label>
              <input type="text" className="input-field" placeholder="Ad Soyad" value={regData.name} onChange={e => setRegData({...regData, name: e.target.value})} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-primary-dark)', marginBottom: '8px' }}>Telefon Numarası *</label>
              <input type="tel" className="input-field" placeholder="0555..." value={regData.phone} onChange={e => setRegData({...regData, phone: e.target.value})} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-primary-dark)', marginBottom: '8px' }}>E-Posta</label>
              <input type="email" className="input-field" placeholder="E-Posta (İsteğe bağlı)" value={regData.email} onChange={e => setRegData({...regData, email: e.target.value})} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-primary-dark)', marginBottom: '8px' }}>Şifre *</label>
              <input type="password" className="input-field" placeholder="Şifreniz" value={regData.password} onChange={e => setRegData({...regData, password: e.target.value})} />
            </div>

            <button type="submit" className="btn btn-primary" style={{ padding: '16px', fontSize: '1.1rem', marginTop: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }} disabled={isLoading}>
              {isLoading ? 'Kaydediliyor...' : 'Kayıt Ol'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <span style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)' }}>Zaten hesabınız var mı? </span>
              <button type="button" onClick={() => setIsRegistering(false)} style={{ background: 'none', border: 'none', color: 'var(--color-primary-dark)', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.95rem' }}>Giriş Yap</button>
            </div>
          </form>
        ) : (
          <>
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'center' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-primary-dark)', marginBottom: '8px' }}>
                  Kullanıcı Adı, E-posta veya Telefon
                </label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Kullanıcı adı, e-posta veya telefon (Örn: c1, m1, 0555...)"
                  value={credential}
                  onChange={(e) => setCredential(e.target.value)}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck="false"
                  autoComplete="username"
                />
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-primary-dark)', marginBottom: '8px' }}>
                  Şifre
                </label>
                <input 
                  type="password" 
                  className="input-field" 
                  placeholder="Şifrenizi girin..." 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck="false"
                  autoComplete="current-password"
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ padding: '16px', fontSize: '1.15rem', marginTop: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
                disabled={isLoading}
              >
                {isLoading ? 'Giriş Yapılıyor...' : 'Giriş Yap'} <ChevronRight size={20} />
              </button>

              <div style={{ textAlign: 'center', marginTop: '16px' }}>
                <span style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)' }}>Hesabınız yok mu? </span>
                <button type="button" onClick={() => setIsRegistering(true)} style={{ background: 'none', border: 'none', color: 'var(--color-primary-dark)', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.95rem' }}>Kayıt Olun</button>
              </div>
            </form>
          </>
        )}
      </div>

      {/* Admin Log In (Secret-ish) - No longer needed because admin can just type admin1 in the same form, but kept for visual structure */}
      <div style={{ position: 'absolute', bottom: '16px', opacity: 0.3, transition: 'opacity 0.2s' }} className="admin-login-trigger">
        <span style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>
          Sistem Yöneticisi iseniz admin1 ile giriş yapabilirsiniz.
        </span>
      </div>

      {/* OTP Modal Overlay */}
      {showOtpModal && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999
        }}>
          <div className="card animate-scale" style={{ width: '90%', maxWidth: '360px', padding: '32px 24px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Doğrulama Kodu</h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '24px' }}>
              {isOtpForLogin 
                ? "Yeni cihaz veya süresi dolmuş oturum. Güvenliğiniz için lütfen telefonunuza gönderilen kodu girin."
                : "Güvenliğiniz için lütfen telefonunuza gönderilen 4 haneli kayıt onay kodunu girin."}
            </p>

            {error && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-danger)', padding: '12px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '16px', textAlign: 'left', borderLeft: '4px solid var(--color-danger)' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <input 
                type="text" 
                className="input-field" 
                placeholder="Örn: 1234" 
                maxLength={4}
                value={otpCode}
                onChange={e => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                style={{ fontSize: '1.5rem', letterSpacing: '8px' }}
              />
              
              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ padding: '16px', fontSize: '1rem' }}
                disabled={isLoading || otpCode.length < 4}
              >
                {isLoading ? 'Doğrulanıyor...' : 'Onayla ve Giriş Yap'}
              </button>
            </form>

            <div style={{ marginTop: '24px' }}>
              {otpTimer > 0 ? (
                <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                  Yeni kod için: <strong style={{ color: 'var(--color-primary-dark)' }}>{otpTimer}s</strong>
                </span>
              ) : (
                <button 
                  type="button" 
                  onClick={() => setOtpTimer(60)} 
                  style={{ background: 'none', border: 'none', color: 'var(--color-primary-dark)', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem' }}
                >
                  Kodu Tekrar Gönder
                </button>
              )}
            </div>
            
            <button 
              type="button" 
              onClick={() => { setShowOtpModal(false); setPendingUser(null); setError(''); }}
              style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', marginTop: '16px', cursor: 'pointer', fontSize: '0.85rem' }}
            >
              İptal Et
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Protected Route Guard
function ProtectedRoute({ children, allowedRole }) {
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/" replace />;
  if (allowedRole && currentUser.role !== allowedRole) return <Navigate to="/" replace />;
  return children;
}

function App() {
  const [showSplash, setShowSplash] = useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 1500); // 1.5 seconds splash screen
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return <SplashScreen />;
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginForm />} />
        <Route path="/customer" element={
          <ProtectedRoute allowedRole="customer">
            <CustomerView />
          </ProtectedRoute>
        } />
        <Route path="/merchant" element={
          <ProtectedRoute allowedRole="merchant">
            <MerchantView />
          </ProtectedRoute>
        } />
        <Route path="/courier" element={
          <ProtectedRoute allowedRole="courier">
            <CourierView />
          </ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute allowedRole="admin">
            <AdminView />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
