/* ===== FIREBASE CONFIGURATION ===== 
 * 
 * SETUP INSTRUCTIONS:
 * 
 * 1. Go to https://console.firebase.google.com/
 * 2. Create a new project (or use existing)
 * 3. Click "Add app" and select "Web" (</> icon)
 * 4. Register your app with a nickname (e.g., "Global Markets")
 * 5. Copy the configuration object below
 * 6. Enable Authentication:
 *    - Go to Build > Authentication
 *    - Click "Get Started"
 *    - Select "Google" from Sign-in providers
 *    - Enable it and add your support email
 *    - Save
 * 7. IMPORTANT: Add authorized domains:
 *    - In Authentication > Settings > Authorized domains
 *    - Add: localhost, 127.0.0.1, and your production domain
 * 
 * Replace the values below with your actual Firebase config
 */

const firebaseConfig = {
    apiKey: "YOUR_API_KEY_HERE",                          // From Firebase Console
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",        // Your project ID + .firebaseapp.com
    projectId: "YOUR_PROJECT_ID",                          // Your Firebase project ID
    storageBucket: "YOUR_PROJECT_ID.appspot.com",         // Your project ID + .appspot.com
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",        // Messaging sender ID from console
    appId: "YOUR_APP_ID",                                  // App ID from console
    measurementId: "YOUR_MEASUREMENT_ID"                   // Optional: Analytics measurement ID
};

/* ===== EXAMPLE CONFIG (Reference Only) =====
const firebaseConfig = {
    apiKey: "AIzaSyD...",
    authDomain: "global-markets-app.firebaseapp.com",
    projectId: "global-markets-app",
    storageBucket: "global-markets-app.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdef123456",
    measurementId: "G-ABCD1234"
};
*/

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = firebaseConfig;
}
