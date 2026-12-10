/**
 * ==============================================================================
 * 👑 ROYAL SHAHI PATRA - DOUBLE NIKAH INVITATION CONFIGURATION
 * ==============================================================================
 * भाई, अगर आपको Parents के नाम या कोई भी डिटेल्स बाद में बदलनी हैं,
 * तो बस नीचे दिए गए fields को बदलें - पूरी वेबसाइट अपने आप अपडेट हो जाएगी।
 * ==============================================================================
 */

window.WEDDING_DATA = {
  // ---------------------------------------------------------------------------
  // 1. दोनों जोड़ियों की जानकारी (Both Couples Info)
  // ---------------------------------------------------------------------------
  couples: [
    {
      groom: "Sayed Haseeb",
      bride: "Sayed Musfira"
    },
    {
      groom: "Sayed Shakeeb",
      bride: "Habiba"
    }
  ],

  groomName: "Sayed Haseeb & Sayed Shakeeb",
  brideName: "Sayed Musfira & Habiba",
  title: "Sayed Haseeb & Sayed Musfira • Sayed Shakeeb & Habiba",

  // शादी का मुख्य निमंत्रण संदेश (Front Envelope Message)
  introNote: "In the name of Allah, the Most Gracious, the Most Merciful. We cordially invite you to celebrate the joyous union and Nikah of…",

  // मुख्य निकाह की तारीख (Nikah Date: YYYY-MM-DD format)
  weddingDate: "2027-01-10",
  venue: "Marul",

  // ---------------------------------------------------------------------------
  // 2. खानदान व माता-पिता की जानकारी (Family Scrolls - Parents Name यहाँ बाद में भरें)
  // ---------------------------------------------------------------------------
  // पहली जोड़ी का परिवार (Couple 1: Sayed Haseeb & Sayed Musfira)
  couple1Family: {
    enabled: true,
    coupleTitle: "Sayed Haseeb & Sayed Musfira",
    groomName: "Sayed Haseeb",
    groomRelLabel: "Son of",
    groomParentA: "", // ← यहाँ दूल्हे के पिता का नाम लिखें (e.g. "Janab ...")
    groomParentB: "", // ← यहाँ दूल्हे की माता का नाम लिखें (e.g. "Mohtarma ...")
    brideName: "Sayed Musfira",
    brideRelLabel: "Daughter of",
    brideParentA: "", // ← यहाँ दुल्हन के पिता का नाम लिखें (e.g. "Janab ...")
    brideParentB: "", // ← यहाँ दुल्हन की माता का नाम लिखें (e.g. "Mohtarma ...")
    fallbackLine: "Together with their beloved families, we warmly invite you to grace the blessed occasion of their Nikah and bless the couple with your heartfelt duas."
  },

  // दूसरी जोड़ी का परिवार (Couple 2: Sayed Shakeeb & Habiba)
  couple2Family: {
    enabled: true,
    coupleTitle: "Sayed Shakeeb & Habiba",
    groomName: "Sayed Shakeeb",
    groomRelLabel: "Son of",
    groomParentA: "", // ← यहाँ दूल्हे के पिता का नाम लिखें (e.g. "Janab ...")
    groomParentB: "", // ← यहाँ दूल्हे की माता का नाम लिखें (e.g. "Mohtarma ...")
    brideName: "Habiba",
    brideRelLabel: "Daughter of",
    brideParentA: "", // ← यहाँ दुल्हन के पिता का नाम लिखें (e.g. "Janab ...")
    brideParentB: "", // ← यहाँ दुल्हन की माता का नाम लिखें (e.g. "Mohtarma ...")
    fallbackLine: "With the blessings of both families, we humbly request the honour of your presence and duas as they begin their lifelong journey together."
  },

  // Legacy compatibility keys (auto-synced)
  groomFamily: {
    enabled: true,
    name: "Sayed Haseeb & Sayed Musfira",
    relLabel: "",
    parentA: "",
    parentB: "",
    grandLabel: "",
    grandA: "",
    grandB: ""
  },
  brideFamily: {
    enabled: true,
    name: "Sayed Shakeeb & Habiba",
    relLabel: "",
    parentA: "",
    parentB: "",
    grandLabel: "",
    grandA: "",
    grandB: ""
  },

  // ---------------------------------------------------------------------------
  // 3. कार्यक्रम (Ceremonies - Only Nikah)
  // ---------------------------------------------------------------------------
  ceremonies: [
    {
      name: "Nikah Ceremony",
      art: "templates/royale/media/vivaah.webp",
      date: "2027-01-10",
      time: "", // Optional: अगर समय जोड़ना हो तो यहाँ लिखें (e.g. "11:30")
      venue: "Marul",
      mapUrl: "https://maps.app.goo.gl/Eyar1G4Q2Nk9jbdJ8?g_st=ac",
      attire: "", // Optional dress code
      enabled: true
    }
  ],

  // ---------------------------------------------------------------------------
  // 4. हमारी कहानी और फोटो गैलरी (Our Story in Pictures)
  // ---------------------------------------------------------------------------
  gallery: [
    {
      type: "portrait",
      image: "uploads/photo1.jpg",
      caption: "#blessedunion",
      hang: 118
    },
    {
      type: "story",
      text: "Two hearts united by faith, duas, and Allah's endless mercy — a double celebration of love and togetherness.",
      hang: 86
    },
    {
      type: "landscape",
      image: "uploads/photo2.jpg",
      caption: "#nikah2027",
      hang: 150
    },
    {
      type: "story",
      text: "May Allah (SWT) fill both homes with barakah, peace, and lifelong happiness.",
      hang: 120
    },
    {
      type: "portrait",
      image: "uploads/photo3.jpg",
      caption: "#foreverwithduas",
      hang: 132
    }
  ],

  // ---------------------------------------------------------------------------
  // 5. परिवार व अहबाब की ओर से दुआएं व मुबारकबाद (Best Compliments)
  // ---------------------------------------------------------------------------
  compliments: [
    "All Beloved Family Members & Elders",
    "Near & Dear Relatives & Well-Wishers",
    "Close Friends & Loved Ones"
  ],

  // ---------------------------------------------------------------------------
  // 6. जरूरी सूचना (Things to Note)
  // ---------------------------------------------------------------------------
  note: "Your gracious presence and heartfelt duas are the greatest blessing as we celebrate this auspicious Nikah in Marul.",

  // ---------------------------------------------------------------------------
  // 7. विदाई संदेश (Farewell Message)
  // ---------------------------------------------------------------------------
  farewell: "Your Presence & Duas Mean the World to Us",

  // ---------------------------------------------------------------------------
  // 8. बैकग्राउंड इस्लामिक निकाह नशीद (Background Wedding Nasheed in Loop)
  // ---------------------------------------------------------------------------
  music: {
    enabled: true,
    src: "templates/music/audio.mp3", // Baraka Allahu Lakuma (Islamic Wedding Nasheed)
    volume: 0.6
  },

  // ---------------------------------------------------------------------------
  // 9. व्हाट्सएप RSVP (Optional - अगर दोस्त का RSVP नंबर डालना हो तो enabled: true करें)
  // ---------------------------------------------------------------------------
  whatsappRSVP: {
    enabled: false,
    phone: "", // दोस्त का नंबर देश कोड के साथ डालें (e.g. "91XXXXXXXXXX")
    contactPerson: "Sayed Family"
  }
};

// =============================================================================
// ENGINE INITIALIZER: Connects WEDDING_DATA + Customer Invites to Royal Engine
// =============================================================================
(function () {
  if (!window.Royale) return;

  const D = window.WEDDING_DATA;
  const RY = window.Royale;
  const isHttp = location.protocol === 'http:' || location.protocol === 'https:';

  // Enable server upload endpoints when running on Cloudflare / HTTP server
  if (isHttp) {
    RY.uploadUrl = '/api/upload';
    RY.audioUploadUrl = '/api/upload-audio';
  }

  // Assemble default template configuration from WEDDING_DATA
  function buildDefaultConfig() {
    return {
      version: 1,
      finalized: true,

      invocation: {
        symbol: 'none',
        religion: 'muslim',
        script: 'arabic',
        custom: 'بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'
      },

      couples: JSON.parse(JSON.stringify(D.couples || [])),
      brideName: D.brideName,
      groomName: D.groomName,
      title: D.title || (D.groomName + ' & ' + D.brideName),
      hostNames: [D.groomName, D.brideName],
      introNote: D.introNote,

      eventISO: D.weddingDate,
      venue: D.venue || 'Marul',
      revealButton: 'Reveal the Date',
      revealAfter: 'Save the Date',

      couple1Family: JSON.parse(JSON.stringify(D.couple1Family || {})),
      couple2Family: JSON.parse(JSON.stringify(D.couple2Family || {})),
      brideFamily: JSON.parse(JSON.stringify(D.brideFamily)),
      groomFamily: JSON.parse(JSON.stringify(D.groomFamily)),

      gallery: {
        enabled: true,
        items: JSON.parse(JSON.stringify(D.gallery))
      },

      ceremonies: JSON.parse(JSON.stringify(D.ceremonies)),

      compliments: {
        enabled: true,
        lead: "With Best Compliments & Duas From:",
        lines: D.compliments.slice()
      },

      note: {
        enabled: true,
        lead: "Things to Note",
        text: D.note
      },

      farewell: {
        line: D.farewell
      },

      social: {
        instagram: false,
        instagramUrl: ''
      },

      music: Object.assign({}, D.music),
      whatsappRSVP: Object.assign({}, D.whatsappRSVP || { enabled: false, phone: '' })
    };
  }

  const baseConfig = buildDefaultConfig();

  // Priority 1: Live Customer Invitation injected by Worker (`/?invite=...`)
  if (window.__ROYAL_INVITE_DATA__ && window.__ROYAL_INVITE_DATA__.config) {
    const invitePayload = window.__ROYAL_INVITE_DATA__;
    RY.isCustomerInvite = true;
    RY.activeInviteId = invitePayload.id || '';
    RY.activeEditKey = invitePayload.editKey || '';

    // Check if the customer is re-editing their own invite with ?edit=1&editKey=...
    let localDraft = null;
    if (RY.mode === 'edit' || RY.mode === 'preview') {
      try {
        const raw = localStorage.getItem('royalEditDraft_' + RY.activeInviteId);
        if (raw) localDraft = JSON.parse(raw);
      } catch (_) {}
    }

    RY.config = Object.assign({}, baseConfig, localDraft || invitePayload.config);
    if (!RY.config.whatsappRSVP) RY.config.whatsappRSVP = Object.assign({}, baseConfig.whatsappRSVP);

    // Override save() so re-editing a published invite keeps its draft scoped to this invite ID
    if (RY.activeInviteId) {
      RY.save = function () {
        RY.syncDerived();
        try {
          localStorage.setItem('royalEditDraft_' + RY.activeInviteId, JSON.stringify(RY.config));
          return true;
        } catch (_) {
          return false;
        }
      };
    }
  } else {
    // Priority 2: Edit / Preview session in progress — keep customer's localStorage edits unless ?fresh=1
    let hasSavedEdits = false;
    const isFresh = new URLSearchParams(location.search).has('fresh');
    if (isFresh) {
      try { localStorage.removeItem(RY.STORAGE_KEY); } catch (_) {}
    }
    if ((RY.mode === 'edit' || RY.mode === 'preview') && !isFresh) {
      try {
        const raw = localStorage.getItem(RY.STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            RY.config = Object.assign({}, baseConfig, parsed);
            if (!RY.config.whatsappRSVP) RY.config.whatsappRSVP = Object.assign({}, baseConfig.whatsappRSVP);
            hasSavedEdits = true;
          }
        }
      } catch (_) {}
    }

    // Priority 3: Demo or brand-new edit session — seed with WEDDING_DATA defaults
    if (!hasSavedEdits) {
      RY.config = baseConfig;
    }
  }

  RY.platform = false;
  RY.syncDerived();

  // Keep global WEDDING_DATA mirrored for countdown/WhatsApp helpers
  window.WEDDING_DATA = Object.assign({}, D, {
    groomName: RY.config.groomName,
    brideName: RY.config.brideName,
    title: RY.config.title,
    weddingDate: RY.config.eventISO,
    ceremonies: RY.config.ceremonies,
    whatsappRSVP: RY.config.whatsappRSVP,
    music: RY.config.music,
  });

  // Hide elephant remnants; hide editor chrome only when NOT editing
  const style = document.createElement('style');
  style.innerHTML = `
    .royale-card__symbol { display: none !important; }
    .royale-gate__decor--elephant-left,
    .royale-gate__decor--elephant-right,
    .royale-date__elephant,
    .royale-gate__elephant { display: none !important; }
    body:not(.is-editing) .ry-inv-btn,
    body:not(.is-editing) .ry-toolbar { display: none !important; }
  `;
  document.head.appendChild(style);
})();
