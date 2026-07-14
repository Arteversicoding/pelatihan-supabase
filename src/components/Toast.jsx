import React, { useEffect } from 'react';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

/**
 * Komponen Toast - Menampilkan notifikasi melayang di pojok layar.
 * Memiliki tipe 'success' (hijau) dan 'error' (merah).
 * Otomatis menghilang setelah beberapa detik.
 */
const Toast = ({ message, type = 'success', onClose, duration = 3000 }) => {
  useEffect(() => {
    // Jalankan timer untuk menutup toast setelah durasi selesai
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    // Bersihkan timer jika komponen di-unmount sebelum selesai
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div className={`toast-container toast-${type}`}>
      <div className="toast-icon">
        {type === 'success' ? (
          <CheckCircle size={20} className="text-success" />
        ) : (
          <AlertCircle size={20} className="text-error" />
        )}
      </div>
      <div className="toast-message">{message}</div>
      <button className="toast-close-btn" onClick={onClose}>
        <X size={16} />
      </button>
    </div>
  );
};

export default Toast;
