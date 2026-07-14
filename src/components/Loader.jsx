import React from 'react';

/**
 * Komponen Loader - Menampilkan spinner loading di tengah layar.
 * Cocok digunakan saat proses autentikasi (login/register) atau pengunggahan file sedang berlangsung.
 */
const Loader = ({ message = 'Memproses...' }) => {
  return (
    <div className="loader-overlay">
      <div className="loader-card">
        <div className="spinner"></div>
        <p className="loader-message">{message}</p>
      </div>
    </div>
  );
};

export default Loader;
