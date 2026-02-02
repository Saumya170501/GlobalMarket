// ===== AUTH CHECK =====
function checkAuth() {
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    const userEmail = localStorage.getItem('userEmail');

    if (!isAuthenticated || !userEmail) {
        window.location.href = 'auth.html?mode=login&redirect=dashboard';
        return false;
    }

    updateUserProfile(userEmail);
    return true;
}

function updateUserProfile(email) {
    const userName = document.getElementById('userName');
    const userAvatar = document.getElementById('userAvatar');

    const name = email.split('@')[0];
    const initials = name.substring(0, 2).toUpperCase();

    if (userName) userName.textContent = name;
    if (userAvatar) userAvatar.textContent = initials;
}

// ===== FIREBASE & AUTH INITIALIZATION =====
let auth = null;
let isFirebaseConfigured = false;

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
            console.log('✅ Firebase initialized');
        }
    } catch (error) {
        console.error('Firebase initialization error:', error);
    }
}

// ===== CHECK EMAIL VERIFICATION =====
async function checkEmailVerification() {
    const authProvider = localStorage.getItem('authProvider');

    // If using Firebase with email/password auth, check verification
    if (isFirebaseConfigured && authProvider === 'email') {
        return new Promise((resolve) => {
            auth.onAuthStateChanged(async (user) => {
                if (!user) {
                    window.location.href = 'auth.html?mode=login';
                    resolve(false);
                    return;
                }

                // Reload user to get latest verification status
                await user.reload();

                if (!user.emailVerified) {
                    // Email not verified - redirect to verification page
                    console.log('❌ Email not verified, redirecting...');
                    window.location.href = 'verify-email.html';
                    resolve(false);
                    return;
                }

                // Email is verified
                console.log('✅ Email verified');
                localStorage.setItem('emailVerified', 'true');
                resolve(true);
            });
        });
    }

    // Google OAuth or local auth - allow access
    return true;
}

// ===== PROFILE DROPDOWN =====
function initProfileDropdown() {
    const profileBtn = document.getElementById('profileBtn');
    const profileMenu = document.getElementById('profileMenu');
    const dropdown = document.querySelector('.profile-dropdown');

    if (!profileBtn || !dropdown) return;

    profileBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropdown.classList.toggle('active');
    });

    document.addEventListener('click', () => {
        dropdown.classList.remove('active');
    });

    if (profileMenu) {
        profileMenu.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }
}

// ===== PROFILE MENU ITEMS =====
function setupProfileMenuItems() {
    const menuItems = {
        'profile': () => alert('Profile page coming soon! 👤\\n\\nEdit your profile information, preferences, and display settings.'),
        'settings': () => alert('Settings page coming soon! ⚙️\\n\\nConfigure notifications, alerts, and app preferences'),
        'billing': () => alert('Billing page coming soon! 💳\\n\\nManage subscription and payment methods.')
    };

    Object.keys(menuItems).forEach(itemId => {
        const links = document.querySelectorAll(`a[href="#${itemId}"]`);
        links.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                menuItems[itemId]();
                document.querySelector('.profile-dropdown')?.classList.remove('active');
            });
        });
    });
}

// ===== LOGOUT =====
function setupLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (!logoutBtn) return;

    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();

        if (confirm('Are you sure you want to sign out?')) {
            localStorage.removeItem('isAuthenticated');
            localStorage.removeItem('userEmail');
            localStorage.removeItem('authProvider');
            localStorage.removeItem('userName');
            localStorage.removeItem('emailVerified');

            console.log('✅ Logged out');
            window.location.href = 'auth.html?mode=login';
        }
    });
}

// ===== NAVIGATION LINKS =====
function setupNavigationLinks() {
    const navHandlers = {
        'watchlists': () => alert('Watchlists page coming soon! 📋\\n\\nCreate and manage custom watchlists.'),
        'alerts': () => alert('Alerts page coming soon! 🔔\\n\\nSet up price alerts and notifications.'),
        'community': () => alert('Community page coming soon! 👥\\n\\nConnect with traders and share insights.')
    };

    Object.keys(navHandlers).forEach(page => {
        const links = document.querySelectorAll(`a[href="#${page}"]`);
        links.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                navHandlers[page]();
            });
        });
    });
}

// ===== WATCHLIST INTERACTIONS =====
function setupWatchlistInteractions() {
    const watchlistItems = document.querySelectorAll('.watchlist-item');
    watchlistItems.forEach(item => {
        item.addEventListener('click', () => {
            watchlistItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            const name = item.querySelector('.watchlist-name').textContent;
            showNotification(`Viewing: ${name}`);
        });
    });

    const addWatchlistBtn = document.querySelector('.add-watchlist-btn');
    if (addWatchlistBtn) {
        addWatchlistBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const name = prompt('Enter watchlist name:');
            if (name && name.trim()) {
                alert(`✅ Watchlist "${name}" created!\\n\\n(In full version, this saves to your account)`);
            }
        });
    }
}

// ===== UPGRADE BUTTONS =====
function setupUpgradeButtons() {
    const upgradeButtons = document.querySelectorAll('.upgrade-btn, .upgrade-card .btn-primary');
    upgradeButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (btn.tagName !== 'A' || btn.getAttribute('href') === '#') {
                e.preventDefault();
                window.location.href = 'index.html#pricing';
            }
        });
    });
}

// ===== ADD MORE PRICES =====
function setupAddPrices() {
    const addPriceBtn = document.querySelector('.add-price-btn');
    if (addPriceBtn) {
        addPriceBtn.addEventListener('click', (e) => {
            e.preventDefault();
            alert('Add Assets coming soon! 📈\\n\\n• Search 500+ assets\\n• Add to price cards\\n• Customize dashboard\\n\\nUpgrade to Pro for unlimited!');
        });
    }
}

// ===== PRICE CARDS =====
const priceData = [
    { symbol: 'BTC', name: 'Bitcoin', price: 42150, change: 2.5, direction: 'up' },
    { symbol: 'SPY', name: 'S&P 500', price: 615.8, change: -0.8, direction: 'down' },
    { symbol: 'GOLD', name: 'Gold', price: 2085, change: 1.2, direction: 'up' },
    { symbol: 'OIL', name: 'Crude Oil', price: 84.32, change: 3.1, direction: 'up' },
    { symbol: 'EUR', name: 'Euro/USD', price: 1.091, change: -0.3, direction: 'down' },
];

function renderPriceCards() {
    const container = document.getElementById('priceCards');
    if (!container) return;

    container.innerHTML = priceData.map(asset => {
        const changeClass = asset.direction === 'up' ? 'positive' : 'negative';
        const arrow = asset.direction === 'up' ? '↑' : '↓';
        const sign = asset.change > 0 ? '+' : '';

        return `
            <div class="price-card" data-symbol="${asset.symbol}">
                <div class="price-card-symbol">${asset.symbol}</div>
                <div class="price-card-value">${asset.price.toLocaleString()}</div>
                <div class="price-card-change ${changeClass}">
                    <span class="change-arrow">${arrow}</span>
                    <span>${sign}${asset.change}%</span>
                </div>
            </div>
        `;
    }).join('');

    const priceCards = container.querySelectorAll('.price-card');
    priceCards.forEach(card => {
        card.addEventListener('click', () => {
            const symbol = card.dataset.symbol;
            alert(`${symbol} Details\\n\\nWould show:\\n• Price chart\\n• Historical data\\n• Correlation scores\\n• News\\n\\n(Coming soon)`);
        });
    });
}

// ===== CORRELATION HEATMAP =====
const correlationData = {
    assets: ['BTC', 'GOLD', 'SPY'],
    matrix: [
        [1.0, 0.15, 0.42],
        [0.15, 1.0, -0.12],
        [0.42, -0.12, 1.0]
    ]
};

function getCorrelationColor(value) {
    if (value >= 0.7) return 'hsl(140, 70%, 45%)';
    if (value >= 0.3) return 'hsl(140, 50%, 50%)';
    if (value >= -0.3) return 'hsl(45, 70%, 55%)';
    if (value >= -0.7) return 'hsl(20, 70%, 55%)';
    return 'hsl(0, 70%, 50%)';
}

function renderCorrelationHeatmap() {
    const container = document.getElementById('correlationHeatmap');
    if (!container) return;

    const { assets, matrix } = correlationData;
    let html = '<div class="heatmap-cell label"></div>';

    assets.forEach(asset => {
        html += `<div class="heatmap-cell label">${asset}</div>`;
    });

    matrix.forEach((row, i) => {
        html += `<div class="heatmap-cell label">${assets[i]}</div>`;

        row.forEach((value, j) => {
            const color = getCorrelationColor(value);
            const displayValue = value.toFixed(2);
            html += `
                <div class="heatmap-cell" style="background: ${color};" title="${assets[i]} vs ${assets[j]}: ${displayValue}">
                    ${displayValue}
                </div>
            `;
        });
    });

    container.innerHTML = html;
}

// ===== ALERTS =====
const alertsData = [
    { icon: '🔔', title: 'BTC dropped 2%', message: 'Alert: BTC below $42K triggered', time: '2 hours ago' },
    { icon: '🔔', title: 'SPY-OIL correlation shift', message: 'Correlation shifted to 0.55', time: '1 hour ago' }
];

function renderAlerts() {
    const container = document.getElementById('alertsList');
    if (!container) return;

    container.innerHTML = alertsData.map(alert => `
        <div class="alert-item">
            <div class="alert-icon">${alert.icon}</div>
            <div class="alert-content">
                <div class="alert-title">${alert.title}</div>
                <div class="alert-message">${alert.message}</div>
                <div class="alert-time">${alert.time}</div>
            </div>
        </div>
    `).join('');
}

// ===== TIMESTAMPS =====
function updateTimestamps() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    const dateTimeString = now.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) + ' at ' + timeString + ' EST';

    const lastUpdate = document.getElementById('lastUpdate');
    const footerUpdate = document.getElementById('footerUpdate');

    if (lastUpdate) lastUpdate.textContent = timeString;
    if (footerUpdate) footerUpdate.textContent = dateTimeString;
}

// ===== AUTO-REFRESH =====
function setupAutoRefresh() {
    setInterval(() => {
        priceData.forEach(asset => {
            asset.price += (Math.random() - 0.5) * asset.price * 0.01;
            asset.change = (Math.random() - 0.5) * 5;
            asset.direction = asset.change > 0 ? 'up' : 'down';
        });
        renderPriceCards();
        updateTimestamps();
    }, 15 * 60 * 1000);
}

// ===== TIME PERIOD SELECTOR =====
function setupTimePeriodSelector() {
    const selector = document.getElementById('timePeriod');
    if (!selector) return;

    selector.addEventListener('change', (e) => {
        showNotification(`Updating to ${e.target.value} period`);
    });
}

// ===== NOTIFICATIONS =====
function showNotification(message) {
    let notification = document.getElementById('dashboardNotification');
    if (!notification) {
        notification = document.createElement('div');
        notification.id = 'dashboardNotification';
        notification.style.cssText = `
            position: fixed; bottom: 24px; right: 24px;
            background: rgba(59, 130, 246, 0.95); color: white;
            padding: 16px 24px; border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            z-index: 1000; font-family: Inter, sans-serif;
            font-size: 14px; font-weight: 500;
            transform: translateY(100px); opacity: 0;
            transition: all 0.3s ease;
        `;
        document.body.appendChild(notification);
    }

    notification.textContent = message;
    setTimeout(() => {
        notification.style.transform = 'translateY(0)';
        notification.style.opacity = '1';
    }, 10);
    setTimeout(() => {
        notification.style.transform = 'translateY(100px)';
        notification.style.opacity = '0';
    }, 3000);
}

// ===== INITIALIZE =====
document.addEventListener('DOMContentLoaded', async () => {
    if (!checkAuth()) return;

    // Initialize Firebase
    initializeFirebase();

    // Check email verification
    const isVerified = await checkEmailVerification();
    if (!isVerified) return;

    // Setup all interactions
    initProfileDropdown();
    setupProfileMenuItems();
    setupLogout();
    setupNavigationLinks();
    setupWatchlistInteractions();
    setupUpgradeButtons();
    setupAddPrices();

    // Render data
    renderPriceCards();
    renderCorrelationHeatmap();
    renderAlerts();
    updateTimestamps();

    // Setup dynamic features
    setupTimePeriodSelector();
    setupAutoRefresh();

    console.log('✅ Dashboard loaded');
    showNotification('Welcome to your dashboard!');
});
