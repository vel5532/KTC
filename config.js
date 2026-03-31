/* ═══════════════════════════════════════════════════════════════
   KALAM TUITION ERP — CONFIGURATION FILE
   ─────────────────────────────────────────────────────────────
   ✏️  EDIT THIS FILE to customise the ERP for your tuition center.
   ⚠️  Do NOT edit code.js or license.js — only edit config.js
   ═══════════════════════════════════════════════════════════════ */

const ERP_CONFIG = {

  /* ── YOUR LICENSE KEY (provided after purchase) ──────────────
     Paste the key you received from the seller here.
     Leave as 'TRIAL' to use the 30-day free trial.           */
  LICENSE_KEY: ''PRO-2025-0C23'',

  /* ── TUITION CENTER DETAILS ──────────────────────────────────
     These appear in the app header, receipts, ID cards,
     report cards, and all printed documents.                  */
  CENTER: {
    name:        'Kalam Tuition',        // Your center name
    tagline:     'Excellence in Education',  // Shown below name
    ownerName:   'Swathi',             // Owner / principal
    phone:       '+91 9600729707',          // Main contact number
    email:       'info@kalamtuition.com',    // Contact email
    address:     '12, Gandhi Street',        // Street address
    city:        'Chidambaram',              // City
    state:       'Tamil Nadu',               // State
    pincode:     '608001',                   // PIN code
    regNumber:   '',                         // Registration number (optional)
    website:     '',                         // Website URL (optional)
  },

  /* ── BRANDING ────────────────────────────────────────────────
     Customise colors and fonts to match your brand.
     Use hex color codes (e.g. #1a56db)                       */
  BRAND: {
    primaryColor:   '#1a56db',   // Main brand color (buttons, sidebar highlight)
    accentColor:    '#f59e0b',   // Accent color (warnings, badges)
    logoText:       'KT',        // 2-letter logo shown in sidebar (e.g. "KT")
    logoEmoji:      '',          // OR use an emoji logo (e.g. "🎓") — overrides logoText
    darkSidebar:    true,        // true = dark sidebar, false = match theme
  },

  /* ── APP SETTINGS ────────────────────────────────────────────*/
  APP: {
    defaultLanguage: 'en',       // 'en' = English, 'ta' = Tamil
    defaultTheme:    'light',    // 'light' or 'dark'
    currencySymbol:  '₹',        // Currency symbol on all amounts
    currencyLocale:  'en-IN',    // Locale for number formatting
    dateFormat:      'DD/MM/YYYY', // Display date format
    academicYear:    '2024-25',  // Current academic year
    timezone:        'Asia/Kolkata',
    studentIdPrefix: 'KLM',      // Auto-generated student ID prefix (e.g. KLM-2024-001)
    receiptPrefix:   'RCP',      // Receipt number prefix
  },

  /* ── FEE SETTINGS ────────────────────────────────────────────*/
  FEES: {
    lateFeePercent:  5,          // Late fee % applied after grace period
    graceDays:       7,          // Days after due date before late fee applies
    defaultDueDay:   5,          // Day of month fees are due (1–28)
  },

  /* ── GOOGLE SHEETS BACKUP ────────────────────────────────────
     Paste your Google Apps Script Web App URL here to enable
     automatic Google Sheets backup.                           */
  GOOGLE_SHEETS: {
    webAppUrl:     'https://script.google.com/macros/s/AKfycbzrcHlg3gJCDLwQUtQSFbEkYc8hgxpeKL4anzzE3_L-hJlDPOwjmY5WRgUGM8FFQPMq/exec',           // Paste your Apps Script URL here
    spreadsheetName: 'Tuition ERP Backup',
    autoSync:      false,        // Auto sync on every backup
    syncInterval:  30,           // Minutes between auto backups
  },

  /* ── NOTIFICATIONS ───────────────────────────────────────────*/
  NOTIFICATIONS: {
    whatsappEnabled: false,      // Enable WhatsApp notifications
    smsEnabled:      false,      // Enable SMS notifications
    pushEnabled:     true,       // Enable browser push notifications
    feeReminderDays: 3,          // Days before due date to send reminder
  },

  /* ── FEATURE FLAGS (controlled by license plan) ──────────────
     These are set automatically based on your LICENSE_KEY.
     Do not edit manually — they will be overwritten.         */
  FEATURES: {
    aiFeatures:      true,
    googleSheets:    true,
    autoBackup:      true,
    multiCenter:     false,
    advancedReports: false,
    apiAccess:       false,
  },

};

/* ─────────────────────────────────────────────────────────────
   Do not modify below this line
───────────────────────────────────────────────────────────── */
window.__ERP_CONFIG__ = ERP_CONFIG;
