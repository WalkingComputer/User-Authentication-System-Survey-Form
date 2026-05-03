// =====================================================
// Auth Page Scripts
// Handles login, signup, forgot/reset password forms
// =====================================================

const API_BASE = '/api/auth';

// --- Toast Notification System ---
function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    toast.innerHTML = `<span>${icons[type] || ''}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => { toast.classList.add('hide'); setTimeout(() => toast.remove(), 300); }, 4000);
}

// --- Set button loading state ---
function setLoading(btn, loading) {
    if (loading) { btn.classList.add('loading'); btn.disabled = true; }
    else { btn.classList.remove('loading'); btn.disabled = false; }
}

// --- Password strength checker ---
function checkPasswordStrength(password) {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
}

function updateStrengthBar(password) {
    const bar = document.querySelector('.password-strength');
    if (bar) bar.setAttribute('data-strength', checkPasswordStrength(password));
}

// --- Toggle password visibility ---
document.addEventListener('click', (e) => {
    if (e.target.closest('.toggle-password')) {
        const btn = e.target.closest('.toggle-password');
        const input = btn.parentElement.querySelector('input');
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        btn.textContent = isPassword ? '🙈' : '👁️';
    }
});

// --- Signup Form ---
const signupForm = document.getElementById('signupForm');
if (signupForm) {
    const passwordInput = signupForm.querySelector('#password');
    if (passwordInput) passwordInput.addEventListener('input', () => updateStrengthBar(passwordInput.value));

    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = signupForm.querySelector('button[type="submit"]');
        const username = document.getElementById('username').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (!username || !email || !password || !confirmPassword) return showToast('Please fill in all fields.', 'error');
        if (password !== confirmPassword) return showToast('Passwords do not match.', 'error');

        setLoading(btn, true);
        try {
            const res = await fetch(`${API_BASE}/signup`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password })
            });
            const data = await res.json();
            if (data.success) { showToast(data.message, 'success'); setTimeout(() => window.location.href = '/index.html', 1500); }
            else showToast(data.message, 'error');
        } catch { showToast('Network error. Please try again.', 'error'); }
        finally { setLoading(btn, false); }
    });
}

// --- Login Form ---
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = loginForm.querySelector('button[type="submit"]');
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        if (!email || !password) return showToast('Please fill in all fields.', 'error');

        setLoading(btn, true);
        try {
            const res = await fetch(`${API_BASE}/login`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (data.success) {
                localStorage.setItem('user', JSON.stringify(data.user));
                showToast('Login successful! Redirecting...', 'success');
                setTimeout(() => window.location.href = '/dashboard.html', 1000);
            } else showToast(data.message, 'error');
        } catch { showToast('Network error. Please try again.', 'error'); }
        finally { setLoading(btn, false); }
    });
}

// --- Forgot Password Form ---
const forgotForm = document.getElementById('forgotForm');
if (forgotForm) {
    forgotForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = forgotForm.querySelector('button[type="submit"]');
        const email = document.getElementById('email').value.trim();
        if (!email) return showToast('Please enter your email.', 'error');

        setLoading(btn, true);
        try {
            const res = await fetch(`${API_BASE}/forgot-password`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await res.json();
            if (data.success) {
                localStorage.setItem('resetEmail', email);
                showToast('OTP sent! Check the server console.', 'success');
                setTimeout(() => window.location.href = '/reset-password.html', 1500);
            } else showToast(data.message, 'error');
        } catch { showToast('Network error. Please try again.', 'error'); }
        finally { setLoading(btn, false); }
    });
}

// --- Reset Password Form ---
const resetForm = document.getElementById('resetForm');
if (resetForm) {
    const emailField = document.getElementById('email');
    if (emailField && localStorage.getItem('resetEmail')) emailField.value = localStorage.getItem('resetEmail');

    resetForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = resetForm.querySelector('button[type="submit"]');
        const email = document.getElementById('email').value.trim();
        const otp = document.getElementById('otp').value.trim();
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (!email || !otp || !newPassword || !confirmPassword) return showToast('Please fill in all fields.', 'error');
        if (newPassword !== confirmPassword) return showToast('Passwords do not match.', 'error');

        setLoading(btn, true);
        try {
            const res = await fetch(`${API_BASE}/reset-password`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp, newPassword })
            });
            const data = await res.json();
            if (data.success) {
                localStorage.removeItem('resetEmail');
                showToast(data.message, 'success');
                setTimeout(() => window.location.href = '/index.html', 1500);
            } else showToast(data.message, 'error');
        } catch { showToast('Network error. Please try again.', 'error'); }
        finally { setLoading(btn, false); }
    });
}

// --- Logout ---
async function logout() {
    try {
        await fetch(`${API_BASE}/logout`, { method: 'POST' });
        localStorage.removeItem('user');
        window.location.href = '/index.html';
    } catch { window.location.href = '/index.html'; }
}

// --- Check session for protected pages ---
async function checkAuth() {
    try {
        const res = await fetch(`${API_BASE}/check-session`);
        const data = await res.json();
        if (!data.loggedIn) window.location.href = '/index.html';
        return data;
    } catch { window.location.href = '/index.html'; }
}
