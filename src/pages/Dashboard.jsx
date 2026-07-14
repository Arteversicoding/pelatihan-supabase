import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { LogOut, Upload, Image, FileText, Calendar, ExternalLink, RefreshCw, Trash2 } from 'lucide-react';

/**
 * Halaman Dashboard - Media Pembelajaran Supabase Storage
 * Halaman utama setelah user berhasil login.
 * Mendemonstrasikan fitur unggah file, validasi format (JPG, JPEG, PNG, PDF),
 * serta pemuatan kembali daftar file yang ada di Supabase Storage.
 */
const Dashboard = ({ user, showToast, setLoading }) => {
  // State untuk menyimpan daftar file dari storage
  const [fileList, setFileList] = useState([]);
  // State untuk melacak file yang sedang dipilih di input form
  const [selectedFile, setSelectedFile] = useState(null);
  // State untuk memicu pemuatan ulang data (refresh)
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const BUCKET_NAME = 'media-pembelajaran';

  // Fungsi untuk mengambil daftar file dari Supabase Storage
  const fetchFiles = async () => {
    try {
      // Menggunakan API list() untuk mendaftarkan semua objek di dalam bucket
      // Kita mengurutkan file berdasarkan waktu pembuatan terbaru (desc)
      const { data, error } = await supabase.storage
        .from(BUCKET_NAME)
        .list('', {
          limit: 100,
          sortBy: { column: 'created_at', order: 'desc' },
        });

      if (error) {
        throw error;
      }

      // Filter data: kita hanya ingin file saja (biasanya data menyertakan placeholder folder kosong jika ada)
      // File asli biasanya tidak memiliki metadata default .emptyFolderPlaceholder
      const filteredFiles = data.filter(file => file.name !== '.emptyFolderPlaceholder');
      setFileList(filteredFiles);
    } catch (err) {
      console.error('Error fetching files:', err);
      showToast('Gagal memuat daftar file: ' + err.message, 'error');
    }
  };

  // Panggil fetchFiles saat komponen pertama kali dirender
  // dan juga setiap kali refreshTrigger berubah nilainya
  useEffect(() => {
    fetchFiles();
  }, [refreshTrigger]);

  // Fungsi untuk menangani logout user
  const handleLogout = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      showToast('Berhasil keluar!', 'success');
    } catch (err) {
      showToast('Gagal logout: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fungsi untuk memvalidasi tipe file yang dipilih oleh user
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Definisikan daftar tipe MIME file yang diperbolehkan (JPG, JPEG, PNG, PDF)
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    
    if (!allowedTypes.includes(file.type)) {
      showToast('Format file tidak didukung! Hanya JPG, JPEG, PNG, dan PDF yang diperbolehkan.', 'error');
      setSelectedFile(null);
      e.target.value = null; // Reset input file
      return;
    }

    // Jika valid, simpan file ke state
    setSelectedFile(file);
  };

  // Fungsi untuk mengunggah file ke Supabase Storage
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      showToast('Pilih file terlebih dahulu!', 'error');
      return;
    }

    setLoading(true);

    try {
      // Membuat nama file yang unik untuk menghindari tabrakan nama file antar siswa
      // Contoh hasil: 1718042941234_tugas-siswa.pdf
      const cleanFileName = selectedFile.name.replace(/[^a-zA-Z0-9.]/g, '_');
      const uniqueFileName = `${Date.now()}_${cleanFileName}`;

      // Memanggil fungsi upload dari Supabase Storage Client
      const { data, error } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(uniqueFileName, selectedFile, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        throw error;
      }

      showToast('File berhasil diunggah ke Supabase Storage!', 'success');
      
      // Reset input file di form
      setSelectedFile(null);
      document.getElementById('file-upload-input').value = null;
      
      // Memicu pengambilan ulang daftar file terbaru
      setRefreshTrigger(prev => prev + 1);
    } catch (err) {
      showToast('Gagal mengunggah file: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fungsi pembantu untuk membuat URL publik gambar/file
  const getPublicUrl = (fileName) => {
    const { data } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(fileName);
    return data.publicUrl;
  };

  // Fungsi pembantu untuk menentukan apakah file tersebut gambar
  const isImage = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    return ['jpg', 'jpeg', 'png'].includes(ext);
  };

  // Fungsi pembantu untuk memformat waktu upload
  const formatTime = (timeString) => {
    const date = new Date(timeString);
    return date.toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  // Fungsi opsional: Menghapus file di storage
  const handleDeleteFile = async (fileName) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus file "${fileName}"?`)) return;

    setLoading(true);
    try {
      const { error } = await supabase.storage
        .from(BUCKET_NAME)
        .remove([fileName]);

      if (error) throw error;

      showToast('File berhasil dihapus!', 'success');
      setRefreshTrigger(prev => prev + 1);
    } catch (err) {
      showToast('Gagal menghapus file: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      {/* Header Dashboard */}
      <header className="dashboard-header">
        <div className="header-info">
          <h1>Dashboard Siswa</h1>
          <p className="user-email">Masuk sebagai: <strong>{user?.email}</strong></p>
        </div>
        <button onClick={handleLogout} className="btn btn-secondary btn-logout">
          <LogOut size={16} />
          <span>Keluar</span>
        </button>
      </header>

      <main className="dashboard-content">
        {/* Kolom Kiri: Form Upload File */}
        <section className="dashboard-card upload-section">
          <h3>Unggah Tugas & Materi</h3>
          <p className="section-desc">Format yang didukung: JPG, JPEG, PNG, PDF</p>
          
          <form onSubmit={handleUpload} className="upload-form">
            <div className="file-drop-area">
              <Upload size={32} className="upload-icon-style" />
              <span className="upload-label">
                {selectedFile ? selectedFile.name : 'Pilih file tugas Anda'}
              </span>
              <input
                id="file-upload-input"
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={handleFileChange}
                className="hidden-file-input"
                required
              />
            </div>
            
            <button type="submit" className="btn btn-primary btn-block" disabled={!selectedFile}>
              <Upload size={18} />
              <span>Unggah ke Supabase</span>
            </button>
          </form>
        </section>

        {/* Kolom Kanan: Daftar File yang diupload */}
        <section className="dashboard-card files-section">
          <div className="section-title-row">
            <h3>Daftar File Unggahan</h3>
            <button onClick={() => setRefreshTrigger(prev => prev + 1)} className="btn-refresh" title="Segarkan data">
              <RefreshCw size={16} />
            </button>
          </div>

          <div className="files-grid">
            {fileList.length === 0 ? (
              <div className="empty-files">
                <FileText size={48} className="empty-icon" />
                <p>Belum ada file yang diunggah. Silakan unggah tugas pertama Anda!</p>
              </div>
            ) : (
              fileList.map((file) => {
                const publicUrl = getPublicUrl(file.name);
                const fileIsImg = isImage(file.name);
                
                return (
                  <div key={file.id || file.name} className="file-card">
                    {/* Bagian Atas: Preview Gambar atau Icon PDF */}
                    <div className="file-preview-box">
                      {fileIsImg ? (
                        <img 
                          src={publicUrl} 
                          alt={file.name} 
                          className="file-img-preview"
                          onError={(e) => { e.target.src = 'https://placehold.co/150x150?text=Error'; }} 
                        />
                      ) : (
                        <div className="pdf-icon-box">
                          <FileText size={48} className="pdf-icon" />
                          <span className="pdf-badge">PDF Document</span>
                        </div>
                      )}
                    </div>

                    {/* Bagian Bawah: Info & Aksi */}
                    <div className="file-info-box">
                      <h4 className="file-title" title={file.name}>
                        {file.name.substring(14)} {/* Memotong prefix timestamp */}
                      </h4>
                      <div className="file-meta">
                        <Calendar size={12} />
                        <span>{formatTime(file.created_at)}</span>
                      </div>
                      
                      <div className="file-actions">
                        {!fileIsImg && (
                          <a 
                            href={publicUrl} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="btn btn-secondary btn-sm btn-open-pdf"
                          >
                            <ExternalLink size={12} />
                            <span>Buka PDF</span>
                          </a>
                        )}
                        {fileIsImg && (
                          <a 
                            href={publicUrl} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="btn btn-secondary btn-sm btn-view-img"
                          >
                            <Image size={12} />
                            <span>Lihat Asli</span>
                          </a>
                        )}
                        <button 
                          onClick={() => handleDeleteFile(file.name)} 
                          className="btn-delete"
                          title="Hapus file"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
