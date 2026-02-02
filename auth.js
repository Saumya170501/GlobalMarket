// ===== FIREBASE INITIALIZATION =====
let auth = null;
let isFirebaseConfigured = false;

function initializeFirebase() {
    try {
        // Check if Firebase config exists and is valid
        if (typeof firebaseConfig !== 'undefined' &&
            firebaseConfig.apiKey &&
            firebaseConfig.apiKey !== 'YOUR_API_KEY_HERE') {

            // Initialize Firebase
            if (!firebase.apps.length) {
                firebase.initializeApp(firebaseConfig);
            }
            auth = firebase.auth();
            isFirebaseConfigured = true;
            console.log('✅ Firebase initialized successfully');
        } else {
            console.warn('⚠️ Firebase not configured. Using local authentication only.');
            console.log('To enable Google OAuth, configure firebase-config.js');
        }
    } catch (error) {
        console.error('Firebase initialization error:', error);
        isFirebaseConfigured = false;
    }
}

// ===== MODE DETECTION =====
function getAuthMode() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('mode') || 'signup';
}

function getRedirectUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('redirect') || 'dashboard.html';
}

// ===== UPDATE UI BASED ON MODE =====
function updateAuthMode() {
    const mode = getAuthMode();
    const isLogin = mode === 'login';

    document.getElementById('authTitle').textContent = isLogin ? 'Welcome Back' : 'Create Account';
    document.getElementById('authSubtitle').textContent = isLogin
        ? 'Sign in to continue to Global Markets'
        : 'Free forever. No credit card required.';

    document.getElementById('submitText').textContent = isLogin ? 'Sign In' : 'Create Account';

    document.getElementById('authSwitch').innerHTML = isLogin
        ? 'Don\'t have an account? <a href="?mode=signup" class="auth-link">Sign Up</a>'
        : 'Already have an account? <a href="?mode=login" class="auth-link">Sign In</a>';

    const confirmPasswordGroup = document.getElementById('confirmPasswordGroup');
    const termsGroup = document.getElementById('termsGroup');

    if (isLogin) {
        confirmPasswordGroup.style.display = 'none';
        termsGroup.style.display = 'none';
        document.getElementById('confirmPassword').removeAttribute('required');
        document.getElementById('terms').removeAttribute('required');
    } else {
        confirmPasswordGroup.style.display = 'block';
        termsGroup.style.display = 'block';
        document.getElementById('confirmPassword').setAttribute('required', '');
        document.getElementById('terms').setAttribute('required', '');
    }
}

// ===== PASSWORD STRENGTH METER =====
function checkPasswordStrength(password) {
    let strength = 0;
    const strengthFill = document.getElementById('strengthFill');
    const strengthText = document.getElementById('strengthText');

    if (password.length === 0) {
        strengthFill.className = 'strength-fill';
        strengthFill.style.width = '0';
        strengthText.textContent = 'Password strength';
        return;
    }

    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;

    strengthFill.classList.remove('weak', 'medium', 'strong');

    if (strength <= 2) {
        strengthFill.classList.add('weak');
        strengthText.textContent = 'Weak password';
        strengthText.style.color = 'var(--error)';
    } else if (strength <= 4) {
        strengthFill.classList.add('medium');
        strengthText.textContent = 'Medium strength';
        strengthText.style.color = 'var(--warning)';
    } else {
        strengthFill.classList.add('strong');
        strengthText.textContent = 'Strong password';
        strengthText.style.color = 'var(--success)';
    }
}

// ===== PASSWORD TOGGLE =====
function setupPasswordToggles() {
    const toggleButtons = [
        { btnId: 'passwordToggle', inputId: 'password' },
        { btnId: 'confirmPasswordToggle', inputId: 'confirmPassword' }
    ];

    toggleButtons.forEach(({ btnId, inputId }) => {
        const btn = document.getElementById(btnId);
        const input = document.getElementById(inputId);

        if (btn && input) {
            btn.addEventListener('click', () => {
                const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
                input.setAttribute('type', type);
                btn.textContent = type === 'password' ? '👁️' : '🙈';
            });
        }
    });
}

// ===== EMAIL VERIFICATION =====
async function sendVerificationEmail() {
    if (!isFirebaseConfigured || !auth.currentUser) {
        console.warn('Cannot send verification email: Firebase not configured or user not logged in');
        return;
    }

    try {
        await auth.currentUser.sendEmailVerification({
            url: window.location.origin + '/dashboard.html',
            handleCodeInApp: false
        });
        return { success: true };
    } catch (error) {
        console.error('Error sending verification email:', error);
        throw error;
    }
}

async function checkEmailVerification() {
    if (!isFirebaseConfigured || !auth.currentUser) {
        return false;
    }

    try {
        await auth.currentUser.reload();
        return auth.currentUser.emailVerified;
    } catch (error) {
        console.error('Error checking email verification:', error);
        return false;
    }
}

// ===== VALIDATION =====
function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(password) {
    return password.length >= 8;
}

function showError(fieldId, message) {
    const errorElement = document.getElementById(fieldId + 'Error');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

function clearError(fieldId) {
    const errorElement = document.getElementById(fieldId + 'Error');
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.style.display = 'none';
    }
}

function clearAllErrors() {
    ['email', 'password', 'confirmPassword'].forEach(clearError);
}

// ===== GOOGLE OAUTH (FIREBASE) =====
async function handleGoogleSignIn() {
    if (!isFirebaseConfigured) {
        alert('Google Sign-In requires Firebase configuration.\n\nPlease configure firebase-config.js with your Firebase credentials.\n\nSee the file for setup instructions.');
        return;
    }

    const googleBtn = document.querySelector('.oauth-google');
    googleBtn.classList.add('loading');
    googleBtn.disabled = true;

    try {
        const provider = new firebase.auth.GoogleAuthProvider();
        const result = await auth.signInWithPopup(provider);

        // User signed in successfully
        const user = result.user;
        console.log('Google Sign-In successful:', user.email);

        // Store auth data
        localStorage.setItem('userEmail', user.email);
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('authProvider', 'google');
        localStorage.setItem('userName', user.displayName || user.email.split('@')[0]);
        localStorage.setItem('emailVerified', 'true'); // Google accounts are pre-verified

        // Redirect to dashboard
        const redirectUrl = getRedirectUrl();
        window.location.href = redirectUrl;

    } catch (error) {
        console.error('Google Sign-In error:', error);
        googleBtn.classList.remove('loading');
        googleBtn.disabled = false;

        if (error.code === 'auth/popup-closed-by-user') {
            // User closed the popup - no error needed
            return;
        }

        alert('Google Sign-In failed: ' + error.message);
    }
}

// ===== EMAIL/PASSWORD AUTH =====
async function handleEmailPasswordAuth(email, password, mode) {
    if (isFirebaseConfigured) {
        // Use Firebase Authentication
        try {
            let userCredential;

            if (mode === 'signup') {
                userCredential = await auth.createUserWithEmailAndPassword(email, password);
                console.log('✅ Firebase signup successful');

                // Send verification email
                await sendVerificationEmail();
                console.log('📧 Verification email sent');
            } else {
                userCredential = await auth.signInWithEmailAndPassword(email, password);
                console.log('✅ Firebase login successful');
            }

            const user = userCredential.user;

            // Store auth data
            localStorage.setItem('userEmail', user.email);
            localStorage.setItem('isAuthenticated', 'true');
            localStorage.setItem('authProvider', 'email');
            localStorage.setItem('userName', user.email.split('@')[0]);
            localStorage.setItem('emailVerified', user.emailVerified.toString());

            return { success: true, user };

        } catch (error) {
            console.error('Firebase auth error:', error);
            throw new Error(error.message);
        }
    } else {
        // Local authentication (no Firebase)
        return await simulateLocalAuth(email, password, mode);
    }
}

// ===== LOCAL AUTH FALLBACK =====
async function simulateLocalAuth(email, password, mode) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            console.log(`${mode === 'login' ? '✅ Local login' : '✅ Local signup'} for:`, email);

            // For local auth, just store the email
            localStorage.setItem('userEmail', email);
            localStorage.setItem('isAuthenticated', 'true');
            localStorage.setItem('authProvider', 'local');
            localStorage.setItem('userName', email.split('@')[0]);

            resolve({ success: true });
        }, 1000);
    });
}

// ===== FORM SUBMISSION =====
async function handleFormSubmit(e) {
    e.preventDefault();
    clearAllErrors();

    const mode = getAuthMode();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const submitBtn = document.getElementById('submitBtn');

    // Validate email
    if (!validateEmail(email)) {
        showError('email', 'Please enter a valid email address');
        return;
    }

    // Validate password
    if (!validatePassword(password)) {
        showError('password', 'Password must be at least 8 characters');
        return;
    }

    // Additional validation for signup
    if (mode === 'signup') {
        const confirmPassword = document.getElementById('confirmPassword').value;
        const termsAccepted = document.getElementById('terms').checked;

        if (password !== confirmPassword) {
            showError('confirmPassword', 'Passwords do not match');
            return;
        }

        if (!termsAccepted) {
            alert('Please accept the Terms of Service and Privacy Policy');
            return;
        }
    }

    // Show loading state
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    try {
        const result = await handleEmailPasswordAuth(email, password, mode);

        // Success - check email verification status
        const redirectUrl = getRedirectUrl();

        if (isFirebaseConfigured && result.user) {
            // Check if email is verified
            if (!result.user.emailVerified) {
                // Email not verified - redirect to verification page
                setTimeout(() => {
                    window.location.href = 'verify-email.html';
                }, 500);
                return;
            }
        }

        // Email is verified or using local auth - redirect to dashboard
        setTimeout(() => {
            window.location.href = redirectUrl;
        }, 500);

    } catch (error) {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;

        if (mode === 'login') {
            showError('password', 'Invalid email or password');
        } else {
            showError('email', error.message || 'An error occurred. Please try again.');
        }
    }
}

// ===== OAUTH BUTTONS =====
function setupOAuthButtons() {
    const googleBtn = document.querySelector('.oauth-google');

    if (googleBtn) {
        googleBtn.addEventListener('click', handleGoogleSignIn);
    }
}

// ===== REAL-TIME VALIDATION =====
function setupRealtimeValidation() {
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');

    emailInput.addEventListener('blur', () => {
        const email = emailInput.value.trim();
        if (email && !validateEmail(email)) {
            showError('email', 'Please enter a valid email address');
        } else {
            clearError('email');
        }
    });

    emailInput.addEventListener('input', () => {
        if (emailInput.value.trim()) clearError('email');
    });

    passwordInput.addEventListener('input', () => {
        checkPasswordStrength(passwordInput.value);
        clearError('password');
    });

    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', () => {
            const password = passwordInput.value;
            const confirmPassword = confirmPasswordInput.value;

            if (confirmPassword && password !== confirmPassword) {
                showError('confirmPassword', 'Passwords do not match');
            } else {
                clearError('confirmPassword');
            }
        });
    }
}

// ===== CHECK IF ALREADY LOGGED IN =====
function checkExistingAuth() {
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    if (isAuthenticated === 'true') {
        const redirectUrl = getRedirectUrl();
        window.location.href = redirectUrl;
    }
}

// ===== INITIALIZE =====
document.addEventListener('DOMContentLoaded', () => {
    // Check if already authenticated
    checkExistingAuth();

    // Initialize Firebase
    initializeFirebase();

    // Setup UI
    updateAuthMode();
    setupPasswordToggles();
    setupOAuthButtons();
    setupRealtimeValidation();

    // Form submission
    const form = document.getElementById('authForm');
    form.addEventListener('submit', handleFormSubmit);

    // Listen for mode changes
    window.addEventListener('popstate', updateAuthMode);

    console.log('🔐 Authentication page loaded');
    console.log('Firebase configured:', isFirebaseConfigured);
});
