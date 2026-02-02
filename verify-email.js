// ===== FIREBASE INITIALIZATION =====
let auth = null;
let isFirebaseConfigured = false;
let verificationCheckInterval = null;
let resendCooldown = null;

function initializeFirebase() {
    try {
        if (typeof firebaseConfig !== 'undefined' &&
            firebaseConfig.apiKey &&
            firebaseConfig.apiKey !== 'YOUR_API_KEY_HERE') {

            if (!firebase.apps.length) {
                firebase.initializeApp(firebaseConfig);
            }
            auth = firebase.auth();
            isFirebaseConfigured = true;
            console.log('✅ Firebase initialized successfully');
        } else {
            console.error('❌ Firebase not configured');
            showMessage('Firebase is not configured. Email verification is not available.', 'error');
        }
    } catch (error) {
        console.error('Firebase initialization error:', error);
        isFirebaseConfigured = false;
        showMessage('Error initializing authentication system.', 'error');
    }
}

// ===== CHECK AUTHENTICATION =====
function checkAuthentication() {
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    const userEmail = localStorage.getItem('userEmail');
    const authProvider = localStorage.getItem('authProvider');

    if (!isAuthenticated || !userEmail) {
        // Not authenticated - redirect to login
        window.location.href = 'auth.html?mode=login';
        return false;
    }

    // If using local auth (no Firebase), redirect to dashboard
    if (!isFirebaseConfigured || authProvider === 'local') {
        window.location.href = 'dashboard.html';
        return false;
    }

    // Display user email
    document.getElementById('userEmailDisplay').textContent = userEmail;
    return true;
}

// ===== WAIT FOR AUTH STATE =====
function waitForAuthState() {
    return new Promise((resolve) => {
        if (!auth) {
            resolve(null);
            return;
        }

        // Wait for auth state to be ready
        const unsubscribe = auth.onAuthStateChanged((user) => {
            unsubscribe();
            resolve(user);
        });
    });
}

// ===== CHECK EMAIL VERIFICATION =====
async function checkEmailVerification() {
    if (!isFirebaseConfigured || !auth) {
        return false;
    }

    try {
        const user = await waitForAuthState();

        if (!user) {
            console.log('No user logged in');
            window.location.href = 'auth.html?mode=login';
            return false;
        }

        // Reload user to get latest emailVerified status
        await user.reload();

        const isVerified = user.emailVerified;
        console.log('Email verified status:', isVerified);

        if (isVerified) {
            // Update localStorage
            localStorage.setItem('emailVerified', 'true');

            // Show success status
            showVerifiedStatus();

            // Redirect to dashboard after a short delay
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2000);

            return true;
        }

        return false;
    } catch (error) {
        console.error('Error checking email verification:', error);
        return false;
    }
}

// ===== SEND/RESEND VERIFICATION EMAIL =====
async function sendVerificationEmail() {
    if (!isFirebaseConfigured || !auth) {
        showMessage('Email verification is not available.', 'error');
        return;
    }

    const resendBtn = document.getElementById('resendBtn');
    resendBtn.disabled = true;
    resendBtn.classList.add('loading');

    try {
        const user = await waitForAuthState();

        if (!user) {
            showMessage('You must be logged in to resend verification email.', 'error');
            window.location.href = 'auth.html?mode=login';
            return;
        }

        await user.sendEmailVerification({
            url: window.location.origin + '/dashboard.html',
            handleCodeInApp: false
        });

        showMessage('✅ Verification email sent! Please check your inbox.', 'success');
        console.log('📧 Verification email sent');

        // Start cooldown timer
        startResendCooldown();

    } catch (error) {
        console.error('Error sending verification email:', error);

        let errorMessage = 'Failed to send verification email. ';
        if (error.code === 'auth/too-many-requests') {
            errorMessage += 'Too many requests. Please try again later.';
        } else {
            errorMessage += error.message;
        }

        showMessage(errorMessage, 'error');
        resendBtn.disabled = false;
        resendBtn.classList.remove('loading');
    }
}

// ===== RESEND COOLDOWN TIMER =====
function startResendCooldown() {
    const resendBtn = document.getElementById('resendBtn');
    const resendTimer = document.getElementById('resendTimer');
    const timerSeconds = document.getElementById('timerSeconds');

    let secondsLeft = 60;

    resendBtn.style.display = 'none';
    resendTimer.style.display = 'block';

    if (resendCooldown) {
        clearInterval(resendCooldown);
    }

    resendCooldown = setInterval(() => {
        secondsLeft--;
        timerSeconds.textContent = secondsLeft;

        if (secondsLeft <= 0) {
            clearInterval(resendCooldown);
            resendTimer.style.display = 'none';
            resendBtn.style.display = 'block';
            resendBtn.disabled = false;
            resendBtn.classList.remove('loading');
        }
    }, 1000);
}

// ===== SHOW STATUS =====
function showPendingStatus() {
    document.getElementById('statusChecking').style.display = 'none';
    document.getElementById('statusPending').style.display = 'block';
    document.getElementById('statusVerified').style.display = 'none';
}

function showVerifiedStatus() {
    document.getElementById('statusChecking').style.display = 'none';
    document.getElementById('statusPending').style.display = 'none';
    document.getElementById('statusVerified').style.display = 'block';

    // Stop auto-checking
    if (verificationCheckInterval) {
        clearInterval(verificationCheckInterval);
    }
}

// ===== SHOW MESSAGE =====
function showMessage(message, type = 'info') {
    const messageBox = document.getElementById('messageBox');
    messageBox.textContent = message;
    messageBox.className = 'message-box message-' + type;
    messageBox.style.display = 'block';

    // Auto-hide after 5 seconds for success messages
    if (type === 'success') {
        setTimeout(() => {
            messageBox.style.display = 'none';
        }, 5000);
    }
}

// ===== AUTO-CHECK VERIFICATION =====
function startAutoCheck() {
    // Initial check
    checkEmailVerification().then(isVerified => {
        if (!isVerified) {
            showPendingStatus();
        }
    });

    // Check every 5 seconds
    verificationCheckInterval = setInterval(async () => {
        await checkEmailVerification();
    }, 5000);
}

// ===== LOGOUT =====
async function handleLogout() {
    if (isFirebaseConfigured && auth) {
        try {
            await auth.signOut();
        } catch (error) {
            console.error('Logout error:', error);
        }
    }

    // Clear localStorage
    localStorage.removeItem('userEmail');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('authProvider');
    localStorage.removeItem('userName');
    localStorage.removeItem('emailVerified');

    // Redirect to login
    window.location.href = 'auth.html?mode=login';
}

// ===== INITIALIZE =====
document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Firebase
    initializeFirebase();

    // Check authentication
    if (!checkAuthentication()) {
        return;
    }

    // Setup event listeners
    document.getElementById('resendBtn').addEventListener('click', sendVerificationEmail);
    document.getElementById('logoutLink').addEventListener('click', (e) => {
        e.preventDefault();
        handleLogout();
    });

    // Start auto-checking for verification
    startAutoCheck();

    console.log('📧 Email verification page loaded');
});

// ===== CLEANUP =====
window.addEventListener('beforeunload', () => {
    if (verificationCheckInterval) {
        clearInterval(verificationCheckInterval);
    }
    if (resendCooldown) {
        clearInterval(resendCooldown);
    }
});
