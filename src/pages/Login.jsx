import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Mail, Lock, LogIn } from 'lucide-react';

/**
 * Halaman Login - Media Pembelajaran Supabase Auth
 * Digunakan untuk autentikasi siswa/user menggunakan Email dan Password.
 */
const Login = ({ onNavigateToRegister, showToast, setLoading }) => {
  // State untuk menyimpan input email & password
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Fungsi untuk menangani submit form login
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Tampilkan loading spinner
    setLoading(true);

    try {
      // Memanggil fungsi login dari Supabase Auth
      // signInWithPassword mengembalikan objek data dan error
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (error) {
        // Jika terjadi error dari API Supabase
        throw error;
      }

      // Jika berhasil masuk
      showToast('Berhasil masuk! Selamat belajar.', 'success');
      console.log('Login sukses:', data);
    } catch (err) {
      // Menampilkan pesan error di Toast
      showToast(err.message || 'Gagal login. Coba periksa kembali email & password Anda.', 'error');
    } finally {
      // Selesai proses, matikan loading spinner
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h2 className="title">Supabase Learning</h2>
          <p className="subtitle">Silakan login untuk mengakses media pembelajaran</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {/* Input Email */}
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input
                id="email"
                type="email"
                required
                placeholder="masukkan@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Input Password */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input
                id="password"
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {/* Tombol Login */}
          <button type="submit" className="btn btn-primary btn-block">
            <LogIn size={18} />
            <span>Masuk</span>
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Belum punya akun?{' '}
            <button className="btn-link" onClick={onNavigateToRegister}>
              Daftar di sini
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
