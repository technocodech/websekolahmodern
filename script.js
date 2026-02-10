// Konfigurasi Backend
let BACKEND_URL = localStorage.getItem('http://0.0.0.0:8000') || 'http://0.0.0.0:8000';

// Elemen DOM
const form = document.getElementById('formPendaftaran');
const submitBtn = document.getElementById('submitBtn');
const submitText = document.getElementById('submitText');
const loadingIcon = document.getElementById('loadingIcon');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');
const configModal = document.getElementById('configModal');
const backendUrlInput = document.getElementById('backendUrl');
const saveConfigBtn = document.getElementById('saveConfig');

// Inisialisasi
document.addEventListener('DOMContentLoaded', function() {
    // Mobile Menu Toggle
    menuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!menuBtn.contains(e.target) && !mobileMenu.contains(e.target)) {
            mobileMenu.classList.add('hidden');
        }
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
                
                // Close mobile menu if open
                mobileMenu.classList.add('hidden');
            }
        });
    });

    // Test backend connection on load
    testBackendConnection();

    // Config modal handlers
    saveConfigBtn.addEventListener('click', saveBackendConfig);
});

// Form Validation
function validateForm() {
    let isValid = true;
    const inputs = form.querySelectorAll('input, select, textarea');
    
    inputs.forEach(input => {
        const errorDiv = input.parentElement.querySelector('.error');
        
        // Reset error
        errorDiv.classList.add('hidden');
        input.classList.remove('border-red-500');
        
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
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
    input.classList.add('border-red-500');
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
        
        const response = await fetch(`${BACKEND_URL}/daftar`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showToast('Pendaftaran berhasil dikirim! Data Anda telah tersimpan.', 'success');
            form.reset();
            
            // Reset floating labels
            form.querySelectorAll('.floating-label input, .floating-label select, .floating-label textarea').forEach(input => {
                input.nextElementSibling.style.top = '0.75rem';
                input.nextElementSibling.style.fontSize = '1rem';
            });
        } else {
            showToast(data.detail || 'Terjadi kesalahan saat mengirim data', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Gagal terhubung ke server. Periksa koneksi atau konfigurasi backend.', 'error');
        // Show config modal if connection fails
        setTimeout(() => {
            configModal.classList.remove('hidden');
        }, 1000);
    } finally {
        // Re-enable submit button
        submitBtn.disabled = false;
        submitText.textContent = 'Kirim Pendaftaran';
        loadingIcon.classList.add('hidden');
    }
});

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
    
    // Show toast
    toast.classList.remove('hidden');
    toast.classList.remove('translate-y-16');
    
    // Auto hide after 5 seconds
    setTimeout(() => {
        toast.classList.add('translate-y-16');
        setTimeout(() => {
            toast.classList.add('hidden');
        }, 300);
    }, 5000);
}

// Test Backend Connection
async function testBackendConnection() {
    try {
        const response = await fetch(`${BACKEND_URL}/`);
        if (response.ok) {
            console.log('Backend connection successful');
        }
    } catch (error) {
        console.warn('Backend connection failed, showing config modal');
        setTimeout(() => {
            configModal.classList.remove('hidden');
        }, 2000);
    }
}

// Save Backend Configuration
function saveBackendConfig() {
    const newUrl = backendUrlInput.value.trim();
    
    if (!newUrl) {
        showToast('URL backend tidak boleh kosong', 'error');
        return;
    }
    
    // Test the new URL
    fetch(newUrl)
        .then(response => {
            if (response.ok) {
                BACKEND_URL = newUrl;
                localStorage.setItem('backend_url', newUrl);
                configModal.classList.add('hidden');
                showToast('Konfigurasi backend berhasil disimpan!', 'success');
            } else {
                showToast('URL backend tidak valid atau tidak merespon', 'error');
            }
        })
        .catch(error => {
            showToast('Gagal terhubung ke URL yang diberikan', 'error');
        });
}

// Floating Labels Enhancement
document.querySelectorAll('.floating-label input, .floating-label select, .floating-label textarea').forEach(input => {
    input.addEventListener('blur', function() {
        if (this.value) {
            this.nextElementSibling.style.top = '0.25rem';
            this.nextElementSibling.style.fontSize = '0.75rem';
        }
    });
    
    input.addEventListener('focus', function() {
        this.nextElementSibling.style.top = '0.25rem';
        this.nextElementSibling.style.fontSize = '0.75rem';
        this.nextElementSibling.style.color = '#D4AF37';
    });
});

// Admin Panel Link (hidden, accessible via console)
console.log('%c🔧 Admin Panel: Tambahkan "?admin=true" di URL untuk akses admin', 'color: #D4AF37; font-weight: bold;');

// Check for admin parameter
if (window.location.search.includes('admin=true')) {
    showAdminPanel();
}

function showAdminPanel() {
    const adminPanel = document.createElement('div');
    adminPanel.id = 'adminPanel';
    adminPanel.innerHTML = `
        <div class="fixed bottom-4 left-4 bg-navy text-white p-4 rounded-lg shadow-lg z-50">
            <h4 class="font-bold mb-2">Admin Panel</h4>
            <button onclick="downloadExcel()" class="btn-gold text-white px-4 py-2 rounded text-sm mb-2 w-full">
                <i class="fas fa-download mr-2"></i>Download Data Excel
            </button>
            <button onclick="viewData()" class="bg-blue-600 text-white px-4 py-2 rounded text-sm w-full">
                <i class="fas fa-eye mr-2"></i>Lihat Data Siswa
            </button>
        </div>
    `;
    document.body.appendChild(adminPanel);
}

// Admin Functions
async function downloadExcel() {
    try {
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
        }
    } catch (error) {
        showToast('Gagal mendownload file Excel', 'error');
    }
}

async function viewData() {
    try {
        const response = await fetch(`${BACKEND_URL}/siswa`);
        const data = await response.json();
        
        // Create modal to display data
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-2xl p-6 max-w-4xl w-full max-h-[80vh] overflow-auto">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-2xl font-bold text-navy">Data Siswa Terdaftar</h3>
                    <button onclick="this.parentElement.parentElement.parentElement.remove()" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                <div class="overflow-x-auto">
                    <table class="min-w-full bg-white">
                        <thead>
                            <tr class="bg-gray-100">
                                <th class="py-2 px-4 border">No</th>
                                <th class="py-2 px-4 border">Nama</th>
                                <th class="py-2 px-4 border">NISN</th>
                                <th class="py-2 px-4 border">Email</th>
                                <th class="py-2 px-4 border">Program</th>
                                <th class="py-2 px-4 border">Tanggal Daftar</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.map((siswa, index) => `
                                <tr>
                                    <td class="py-2 px-4 border">${index + 1}</td>
                                    <td class="py-2 px-4 border">${siswa.nama}</td>
                                    <td class="py-2 px-4 border">${siswa.nisn}</td>
                                    <td class="py-2 px-4 border">${siswa.email}</td>
                                    <td class="py-2 px-4 border">${siswa.program}</td>
                                    <td class="py-2 px-4 border">${new Date(siswa.created_at).toLocaleDateString()}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                <div class="mt-4 text-right">
                    <button onclick="downloadExcel()" class="btn-gold text-white px-4 py-2 rounded">
                        <i class="fas fa-download mr-2"></i>Download Excel
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    } catch (error) {
        showToast('Gagal mengambil data siswa', 'error');
    }
}