// =====================================================
// Survey Form Scripts
// Handles form interactions, star rating, and submission
// =====================================================

// --- Toast Notification (reused from auth.js pattern) ---
function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) { container = document.createElement('div'); container.className = 'toast-container'; document.body.appendChild(container); }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    toast.innerHTML = `<span>${icons[type]||''}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => { toast.classList.add('hide'); setTimeout(() => toast.remove(), 300); }, 4000);
}

// --- Star Rating System ---
let selectedRating = 0;

function initStarRating() {
    const stars = document.querySelectorAll('.star-rating .star');
    stars.forEach(star => {
        star.addEventListener('mouseenter', () => {
            const val = parseInt(star.dataset.value);
            stars.forEach(s => { s.classList.toggle('active', parseInt(s.dataset.value) <= val); });
        });
        star.addEventListener('click', () => {
            selectedRating = parseInt(star.dataset.value);
            stars.forEach(s => { s.classList.toggle('active', parseInt(s.dataset.value) <= selectedRating); });
        });
    });
    const container = document.querySelector('.star-rating');
    if (container) {
        container.addEventListener('mouseleave', () => {
            document.querySelectorAll('.star-rating .star').forEach(s => {
                s.classList.toggle('active', parseInt(s.dataset.value) <= selectedRating);
            });
        });
    }
}

// --- Radio/Checkbox selection highlight ---
function initSelectionHighlight() {
    document.querySelectorAll('.radio-option input[type="radio"]').forEach(radio => {
        radio.addEventListener('change', () => {
            const group = radio.closest('.radio-group');
            group.querySelectorAll('.radio-option').forEach(opt => opt.classList.remove('selected'));
            radio.closest('.radio-option').classList.add('selected');
        });
    });
    document.querySelectorAll('.checkbox-option input[type="checkbox"]').forEach(cb => {
        cb.addEventListener('change', () => {
            cb.closest('.checkbox-option').classList.toggle('selected', cb.checked);
        });
    });
}

// --- Auto-fill submission date ---
function initDate() {
    const dateInput = document.getElementById('submissionDate');
    if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];
}

// --- Survey Form Submission ---
function initSurveyForm() {
    const form = document.getElementById('surveyForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');

        // Collect form data
        const name = document.getElementById('surveyName').value.trim();
        const age = document.getElementById('surveyAge').value;
        const email = document.getElementById('surveyEmail').value.trim();
        const submissionDate = document.getElementById('submissionDate').value;

        // Gender radio
        const genderEl = document.querySelector('input[name="gender"]:checked');
        const gender = genderEl ? genderEl.value : '';

        // Programming languages checkboxes
        const langCheckboxes = document.querySelectorAll('input[name="progLang"]:checked');
        const programming_languages_known = Array.from(langCheckboxes).map(cb => cb.value);

        // Dropdowns
        const preferred_language = document.getElementById('preferredLang').value;
        const favorite_ide = document.getElementById('favoriteIde').value;
        const preferred_lab_time = document.getElementById('preferredTime').value;

        // Satisfaction radio
        const satEl = document.querySelector('input[name="satisfaction"]:checked');
        const satisfaction_level = satEl ? satEl.value : '';

        // Suggestions textarea
        const suggestions = document.getElementById('suggestions').value.trim();

        // Validations
        if (!name || !age || !gender || !email || !satisfaction_level || !selectedRating || !submissionDate) {
            return showToast('Please fill in all required fields.', 'error');
        }

        btn.classList.add('loading'); btn.disabled = true;

        try {
            const res = await fetch('/api/survey/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name, age: parseInt(age), gender, email,
                    programming_languages_known, preferred_language,
                    satisfaction_level, lab_infrastructure_rating: selectedRating,
                    favorite_ide, preferred_lab_time, suggestions,
                    submission_date: submissionDate
                })
            });
            const data = await res.json();
            if (data.success) {
                showToast(data.message, 'success');
                setTimeout(() => { form.reset(); selectedRating = 0; initDate();
                    document.querySelectorAll('.star-rating .star').forEach(s => s.classList.remove('active'));
                    document.querySelectorAll('.radio-option, .checkbox-option').forEach(o => o.classList.remove('selected'));
                }, 500);
            } else showToast(data.message, 'error');
        } catch { showToast('Network error. Please try again.', 'error'); }
        finally { btn.classList.remove('loading'); btn.disabled = false; }
    });
}

// --- Initialize everything on DOM load ---
document.addEventListener('DOMContentLoaded', () => {
    initStarRating();
    initSelectionHighlight();
    initDate();
    initSurveyForm();
});
