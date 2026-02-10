// script.js - Untuk Form Pendaftaran Sekolah Profesional Premium

// Konfigurasi Backend
let BACKEND_URL = localStorage.getItem('https://9758-114-10-113-162.ngrok-free.app') || 'https://9758-114-10-113-162.ngrok-free.app';

// Elemen DOM
const form = document.getElementById('formPendaftaran');
const submitBtn = document.getElementById('submitBtn');
const submitText = document.getElementById('submitText');
const loadingIcon = document.getElementById('loadingIcon');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const configModal = document.getElementById('configModal');
const backendUrlInput = document.getElementById('backendUrl');

// Inisialisasi
document.addEventListener('DOMContentLoaded', function() {
    console.log('Form pendaftaran siap digunakan');
    console.log('Backend URL:', BACKEND_URL);
    
    // Setup floating labels
    setupFloatingLabels();
    
    // Test koneksi backend saat load
    testBackendConnection();
    
    // Cek parameter admin
    if (window.location.search.includes('admin=true')) {
        showAdminPanel();
    }
});

// Setup Floating Labels
function setupFloatingLabels() {
    const floatingInputs = document.querySelectorAll('.floating-label input, .floating-label select, .floating-label textarea');
    
    floatingInputs.forEach(input => {
        // Initialize based on existing value
        if (input.value) {
            const label = input.nextElementSibling;
            label.style.top = '0.25rem';
            label.style.fontSize = '0.75rem';
            label.style.color = '#D4AF37';
        }
        
        // Handle focus
        input.addEventListener('focus', function() {
            const label = this.nextElementSibling;
            label.style.top = '0.25rem';
            label.style.fontSize = '0.75rem';
            label.style.color = '#D4AF37';
        });
        
        // Handle blur
        input.addEventListener('blur', function() {
            const label = this.nextElementSibling;
            if (!this.value) {
                label.style.top = '0.75rem';
                label.style.fontSize = '1rem';
                label.style.color = '#6b7280';
            }
        });
        
        // Handle change for select
        if (input.tagName === 'SELECT') {
            input.addEventListener('change', function() {
                const label = this.nextElementSibling;
                if (this.value) {
                    label.style.top = '0.25rem';
                    label.style.fontSize = '0.75rem';
                    label.style.color = '#D4AF37';
                } else {
                    label.style.top = '0.75rem';
                    label.style.fontSize = '1rem';
                    label.style.color = '#6b7280';
                }
            });
        }
    });
}

// Form Validation
function validateForm() {
    let isValid = true;
    const inputs = form.querySelectorAll('input, select, textarea');
    
    inputs.forEach(input => {
        const errorDiv = input.parentElement.querySelector('.error');
        
        // Reset error
        if (errorDiv) {
            errorDiv.classList.add('hidden');
            input.classList.remove('border-red-500');
        }
        
        // Required field validation
        if (input.hasAttribute('required') && !input.value.trim()) {
            showError(input, 'Field ini wajib diisi');
            isValid = false;
        }
        
        // Email validation
        if (input.type === 'email' && input.value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(input.value)) {
                showError(input, 'Format email tidak valid');
                isValid = false;
            }
        }
        
        // NISN validation (10 digits)
        if (input.name === 'nisn' && input.value) {
            const nisnRegex = /^\d{10}$/;
            if (!nisnRegex.test(input.value)) {
                showError(input, 'NISN harus 10 digit angka');
                isValid = false;
            }
        }
        
        // Phone validation
        if (input.name === 'nomor_hp' && input.value) {
            const phoneRegex = /^\d{10,13}$/;
            if (!phoneRegex.test(input.value)) {
                showError(input, 'Nomor HP harus 10-13 digit angka');
                isValid = false;
            }
        }
        
        // File validation
        if (input.type === 'file' && input.files.length > 0) {
            const file = input.files[0];
            const maxSize = 2 * 1024 * 1024; // 2MB
            const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
            
            if (file.size > maxSize) {
                showError(input, 'Ukuran file maksimal 2MB');
                isValid = false;
            }
            
            if (!allowedTypes.includes(file.type)) {
                showError(input, 'Format file harus JPG atau PNG');
                isValid = false;
            }
        }
    });
    
    return isValid;
}

function showError(input, message) {
    const errorDiv = input.parentElement.querySelector('.error');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.classList.remove('hidden');
        input.classList.add('border-red-500');
    }
}

// Form Submission
form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    if (!validateForm()) {
        showToast('Harap perbaiki data yang invalid', 'error');
        return;
    }
    
    // Disable submit button
    submitBtn.disabled = true;
    submitText.textContent = 'Mengirim...';
    loadingIcon.classList.remove('hidden');
    
    try {
        const formData = new FormData(form);
        
        // Kirim ke backend Flask
        const response = await fetch(`${BACKEND_URL}/daftar`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showToast('Pendaftaran berhasil dikirim! Data Anda telah tersimpan.', 'success');
            form.reset();
            
            // Reset floating labels
            resetFloatingLabels();
        } else {
            showToast(data.detail || 'Terjadi kesalahan saat mengirim data', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Gagal terhubung ke server. Periksa koneksi atau konfigurasi backend.', 'error');
        // Tampilkan modal konfigurasi jika koneksi gagal
        setTimeout(() => {
            showConfigModal();
        }, 1000);
    } finally {
        // Re-enable submit button
        submitBtn.disabled = false;
        submitText.textContent = 'Kirim Pendaftaran';
        loadingIcon.classList.add('hidden');
    }
});

// Reset Floating Labels
function resetFloatingLabels() {
    const floatingInputs = document.querySelectorAll('.floating-label input, .floating-label select, .floating-label textarea');
    
    floatingInputs.forEach(input => {
        const label = input.nextElementSibling;
        label.style.top = '0.75rem';
        label.style.fontSize = '1rem';
        label.style.color = '#6b7280';
    });
}

// Toast Notification
function showToast(message, type = 'success') {
    toastMessage.textContent = message;
    
    // Set color based on type
    if (type === 'error') {
        toast.classList.remove('bg-green-600');
        toast.classList.add('bg-red-600');
    } else {
        toast.classList.remove('bg-red-600');
        toast.classList.add('bg-green-600');
    }
    
    // Show toast with animation
    toast.classList.remove('hidden');
    toast.style.animation = 'slideIn 0.3s ease-out';
    
    // Auto hide after 5 seconds
    setTimeout(() => {
        hideToast();
    }, 5000);
}

function hideToast() {
    toast.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 300);
}

// Backend Configuration
function showConfigModal() {
    if (configModal) {
        backendUrlInput.value = BACKEND_URL;
        configModal.classList.remove('hidden');
    }
}

function hideConfigModal() {
    if (configModal) {
        configModal.classList.add('hidden');
    }
}

async function testConnection() {
    const url = backendUrlInput.value.trim();
    
    if (!url) {
        showToast('URL backend tidak boleh kosong', 'error');
        return;
    }
    
    try {
        showToast('Menguji koneksi...', 'success');
        const response = await fetch(url);
        
        if (response.ok) {
            showToast('Koneksi berhasil!', 'success');
        } else {
            showToast('Server merespon tapi dengan status error', 'error');
        }
    } catch (error) {
        showToast('Gagal terhubung ke server', 'error');
    }
}

function saveBackendConfig() {
    const newUrl = backendUrlInput.value.trim();
    
    if (!newUrl) {
        showToast('URL backend tidak boleh kosong', 'error');
        return;
    }
    
    // Validasi URL
    try {
        new URL(newUrl);
    } catch (e) {
        showToast('Format URL tidak valid', 'error');
        return;
    }
    
    BACKEND_URL = newUrl;
    localStorage.setItem('backend_url', newUrl);
    hideConfigModal();
    showToast('Konfigurasi backend berhasil disimpan!', 'success');
    
    // Test koneksi dengan URL baru
    testBackendConnection();
}

// Test Backend Connection
async function testBackendConnection() {
    try {
        console.log('Testing connection to:', BACKEND_URL);
        const response = await fetch(BACKEND_URL);
        
        if (response.ok) {
            console.log('Backend connection successful');
            return true;
        } else {
            console.warn('Backend connection failed with status:', response.status);
            return false;
        }
    } catch (error) {
        console.warn('Backend connection failed:', error.message);
        
        // Tampilkan modal konfigurasi jika belum pernah dikonfigurasi
        if (!localStorage.getItem('backend_url')) {
            setTimeout(() => {
                showConfigModal();
            }, 2000);
        }
        return false;
    }
}

// Admin Functions
function showAdminPanel() {
    console.log('%c🔧 Admin Panel diaktifkan', 'color: #D4AF37; font-weight: bold;');
    
    const adminPanel = document.createElement('div');
    adminPanel.id = 'adminPanel';
    adminPanel.innerHTML = `
        <div class="fixed bottom-4 left-4 bg-navy text-white p-4 rounded-lg shadow-lg z-50">
            <h4 class="font-bold mb-2 text-yellow-400">Admin Panel</h4>
            <button onclick="downloadExcel()" class="btn-gold text-white px-4 py-2 rounded text-sm mb-2 w-full hover:opacity-90 transition">
                <i class="fas fa-download mr-2"></i>Download Data Excel
            </button>
            <button onclick="viewData()" class="bg-blue-600 text-white px-4 py-2 rounded text-sm w-full hover:bg-blue-700 transition">
                <i class="fas fa-eye mr-2"></i>Lihat Data Siswa
            </button>
        </div>
    `;
    document.body.appendChild(adminPanel);
}

async function downloadExcel() {
    try {
        showToast('Mendownload file Excel...', 'success');
        const response = await fetch(`${BACKEND_URL}/export/xls`);
        
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'data_siswa.xlsx';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            showToast('File Excel berhasil didownload', 'success');
        } else {
            throw new Error('Failed to download');
        }
    } catch (error) {
        showToast('Gagal mendownload file Excel', 'error');
    }
}

async function viewData() {
    try {
        showToast('Mengambil data siswa...', 'success');
        const response = await fetch(`${BACKEND_URL}/siswa`);
        const data = await response.json();
        
        // Create modal to display data
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-2xl p-6 max-w-6xl w-full max-h-[80vh] overflow-auto">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-2xl font-bold text-navy">Data Siswa Terdaftar</h3>
                    <button onclick="this.parentElement.parentElement.parentElement.remove()" 
                            class="text-gray-500 hover:text-gray-700 text-2xl">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="overflow-x-auto">
                    <table class="min-w-full bg-white border-collapse">
                        <thead class="bg-gray-100">
                            <tr>
                                <th class="py-3 px-4 border text-left">No</th>
                                <th class="py-3 px-4 border text-left">Nama</th>
                                <th class="py-3 px-4 border text-left">NISN</th>
                                <th class="py-3 px-4 border text-left">Email</th>
                                <th class="py-3 px-4 border text-left">Program</th>
                                <th class="py-3 px-4 border text-left">Tanggal Daftar</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.length > 0 ? data.map((siswa, index) => `
                                <tr class="hover:bg-gray-50">
                                    <td class="py-3 px-4 border">${index + 1}</td>
                                    <td class="py-3 px-4 border">${siswa.nama || '-'}</td>
                                    <td class="py-3 px-4 border">${siswa.nisn || '-'}</td>
                                    <td class="py-3 px-4 border">${siswa.email || '-'}</td>
                                    <td class="py-3 px-4 border">${siswa.program || '-'}</td>
                                    <td class="py-3 px-4 border">${siswa.created_at ? new Date(siswa.created_at).toLocaleDateString('id-ID') : '-'}</td>
                                </tr>
                            `).join('') : `
                                <tr>
                                    <td colspan="6" class="py-8 text-center text-gray-500">
                                        <i class="fas fa-database text-3xl mb-2 block"></i>
                                        Belum ada data siswa
                                    </td>
                                </tr>
                            `}
                        </tbody>
                    </table>
                </div>
                <div class="mt-6 flex justify-between items-center">
                    <div class="text-gray-600">
                        Total: ${data.length} siswa
                    </div>
                    <div class="space-x-2">
                        <button onclick="downloadExcel()" class="btn-gold text-white px-4 py-2 rounded text-sm">
                            <i class="fas fa-download mr-2"></i>Download Excel
                        </button>
                        <button onclick="this.parentElement.parentElement.parentElement.remove()" 
                                class="bg-gray-300 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-400">
                            Tutup
                        </button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    } catch (error) {
        console.error('Error fetching data:', error);
        showToast('Gagal mengambil data siswa', 'error');
    }
}

// Hotkey untuk membuka admin panel (Ctrl+Shift+A)
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        if (!document.getElementById('adminPanel')) {
            showAdminPanel();
            showToast('Admin Panel diaktifkan', 'success');
        }
    }
});

// Log untuk petunjuk admin
console.log('%c🔧 Petunjuk Admin:', 'color: #D4AF37; font-weight: bold;');
console.log('%c1. Tambahkan "?admin=true" di URL untuk akses admin', 'color: #4CAF50;');
console.log('%c2. Atau gunakan shortcut keyboard: Ctrl+Shift+A', 'color: #4CAF50;');

console.log('%c3. URL Backend saat ini:', 'color: #2196F3;', BACKEND_URL);
