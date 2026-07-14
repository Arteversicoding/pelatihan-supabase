import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabaseClient';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Loader from './components/Loader';
import Toast from './components/Toast';

/**
 * Komponen Root (App.jsx) - Mengatur Alur Aplikasi (Routing & State Sesi)
 * Komponen ini mendengarkan status login pengguna secara langsung melalui Supabase Auth
 * dan merender halaman yang sesuai (Login, Register, atau Dashboard).
 */
function App() {
  // State untuk melacak data user yang aktif login
  const [user, setUser] = useState(null);
  
  // State untuk menentukan halaman mana yang sedang dibuka ('login', 'register', 'dashboard')
  const [view, setView] = useState('login');
  
  // State untuk mengontrol status loading spinner
  const [loading, setLoading] = useState(false);
  
  // State untuk mengontrol pesan notifikasi (Toast)
  const [toast, setToast] = useState(null); // { message: '', type: 'success' | 'error' }

  // Fungsi pembantu untuk memicu notifikasi Toast dari komponen anak
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  // Fungsi untuk memvalidasi sesi aktif pengguna pada saat aplikasi dimuat pertama kali
  const checkUserSession = async () => {
    setLoading(true);
    try {
      // Mengambil sesi user yang aktif dari local storage browser
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) throw error;
      
      if (session) {
        // Jika ada sesi aktif, simpan data user dan arahkan ke Dashboard
        setUser(session.user);
        setView('dashboard');
      } else {
        // Jika tidak ada sesi, arahkan ke halaman Login
        setView('login');
      }
    } catch (err) {
      console.error('Session error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // 1. Jalankan pengecekan sesi saat pertama kali aplikasi dibuka
    checkUserSession();

    // 2. Daftarkan event listener untuk memantau perubahan status autentikasi di Supabase
    // Event ini akan dipicu saat: SIGNED_IN (login), SIGNED_OUT (logout), TOKEN_REFRESHED, dll.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth change event:', event);
      
      if (session) {
        setUser(session.user);
        setView('dashboard');
      } else {
        setUser(null);
        // Jangan paksa arahkan ke login jika user sedang di halaman register
        setView(prev => prev === 'register' ? 'register' : 'login');
      }
    });

    // 3. Hapus subscription saat komponen di-unmount agar tidak terjadi kebocoran memori
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Fungsi pembantu untuk menutup notifikasi Toast
  const handleCloseToast = () => {
    setToast(null);
  };

  return (
    <div className="app-root">
      {/* 1. Tampilkan Loader di atas layar jika state loading bernilai true */}
      {loading && <Loader message="Sedang memproses..." />}

      {/* 2. Tampilkan Toast Notifikasi di kanan bawah jika state toast tidak null */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={handleCloseToast}
        />
      )}

      {/* 3. Conditional Rendering Halaman berdasarkan state 'view' */}
      {view === 'login' && (
        <Login
          onNavigateToRegister={() => setView('register')}
          showToast={showToast}
          setLoading={setLoading}
        />
      )}

      {view === 'register' && (
        <Register
          onNavigateToLogin={() => setView('login')}
          showToast={showToast}
          setLoading={setLoading}
        />
      )}

      {view === 'dashboard' && (
        <Dashboard
          user={user}
          showToast={showToast}
          setLoading={setLoading}
        />
      )}
    </div>
  );
}

export default App;
