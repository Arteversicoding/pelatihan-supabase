import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Mail, Lock, UserPlus } from 'lucide-react';

/**
 * Halaman Register - Media Pembelajaran Supabase Auth
 * Digunakan untuk mendaftarkan akun baru ke database autentikasi Supabase.
 */
const Register = ({ onNavigateToLogin, showToast, setLoading }) => {
  // State untuk menyimpan input email & password
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Fungsi untuk menangani proses pendaftaran
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Tampilkan loading spinner
    setLoading(true);

    try {
      // Memanggil fungsi registrasi akun dari Supabase Auth
      // signUp mengembalikan objek data dan error
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
      });

      if (error) {
        // Jika terjadi error dari API Supabase
        throw error;
      }

      // Jika pendaftaran berhasil
      showToast('Pendaftaran sukses! Silakan login.', 'success');
      console.log('Register sukses:', data);
      
      // Arahkan kembali ke halaman login
      onNavigateToLogin();
    } catch (err) {
      // Menampilkan pesan error di Toast
      showToast(err.message || 'Gagal mendaftar. Silakan coba lagi.', 'error');
    } finally {
      // Matikan loading spinner
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h2 className="title">Supabase Learning</h2>
          <p className="subtitle">Daftarkan akun baru untuk mulai belajar</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {/* Input Email */}
          <div className="form-group">
            <label htmlFor="reg-email">Email</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input
                id="reg-email"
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
            <label htmlFor="reg-password">Password</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input
                id="reg-password"
                type="password"
                required
                placeholder="Min. 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
              />
            </div>
          </div>

          {/* Tombol Register */}
          <button type="submit" className="btn btn-primary btn-block">
            <UserPlus size={18} />
            <span>Daftar Akun</span>
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Sudah memiliki akun?{' '}
            <button className="btn-link" onClick={onNavigateToLogin}>
              Login di sini
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
