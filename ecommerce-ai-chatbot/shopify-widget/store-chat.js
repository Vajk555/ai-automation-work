(function(){
    const MAKE_WEBHOOK_URL = 'https://hook.eu1.make.com/YOUR_WEBHOOK_ID';

    // ── CLOUDINARY KONFIGURÁCIÓ ──
    const CLOUDINARY_CLOUD = 'YOUR_CLOUD_NAME';
    const CLOUDINARY_PRESET = 'YOUR_UPLOAD_PRESET';
    const CLOUDINARY_URL = 'https://api.cloudinary.com/v1_1/' + CLOUDINARY_CLOUD + '/image/upload';

    // Reklamáció állapot — gyűjti a képeket és majd az emailbe küldi
    let uploadedImages = []; // [{url, filename}]
    let awaitingEmail = false; // ha true, a következő user üzenet az email cím

    // Nyelv felismerése: elsőként a Shopify locale (HTML lang), aztán böngésző
    const htmlLang = (document.documentElement.lang || '').toLowerCase().split('-')[0];
    const navLang = (navigator.language || 'en').toLowerCase().split('-')[0];
    const SUPPORTED = ['hu', 'en', 'de', 'ro', 'sk', 'cs', 'pl', 'hr', 'sl', 'fr', 'es', 'it'];
    const LANG = SUPPORTED.includes(htmlLang) ? htmlLang : (SUPPORTED.includes(navLang) ? navLang : 'en');

    // UI szövegek nyelvenként (csak a widget feliratai - a bot tartalmát Claude adja)
    const I18N = {
      hu: { subtitle: 'Online ügyfélszolgálat', reset: 'Újraindítás', close: 'Bezárás', placeholder: 'Üzenet...', greeting: 'Szia! Üdv a FashionStore ügyfélszolgálatán! Hogy segíthetek ma?', chips: ['Visszaküldés', 'Csere', 'Egyéb'], noReply: 'Sajnos nem kaptam választ.', error: 'Sajnos valami hiba történt. Kérlek próbáld újra, vagy írj az support@example-store.com címre!', csatQ: 'Hasznos volt?', csatUp: '👍', csatDown: '👎', csatThanksUp: 'Örülök, hogy tudtam segíteni! 😊', csatThanksDown: 'Köszönöm a visszajelzést! Kollégáink fejleszteni fogják a válaszokat.', attachTitle: 'Kép csatolása', uploading: 'Kép feltöltése...', uploadError: 'Sajnos nem sikerült feltölteni a képet. Próbáld újra!', fileTooBig: 'A fájl túl nagy (max 10 MB).', notImage: 'Csak képet lehet feltölteni.', imgSent: 'Kép elküldve.', askEmail: 'Kérlek add meg az email címedet, hogy kollégáink fel tudják venni veled a kapcsolatot:', emailInvalid: 'Ez nem tűnik érvényes email címnek. Próbáld újra!', emailReceived: 'Köszönöm! Email továbbítva az ügyfélszolgálatnak, hamarosan jelentkezünk.', anythingElse: 'Szeretnél még valamit hozzátenni?', anythingElseYes: 'Igen, hozzáadnék', anythingElseNo: 'Nem, küldjük el', sentToCS: 'Köszönöm! A reklamációt továbbítottuk az ügyfélszolgálatnak, hamarosan jelentkezünk emailben. Szép napot kívánunk! 🛍️' },
      en: { subtitle: 'Online customer service', reset: 'Restart', close: 'Close', placeholder: 'Message...', greeting: 'Hi! Welcome to FashionStore customer service! How can I help you today?', chips: ['Return', 'Exchange', 'Other'], noReply: 'Sorry, no response received.', error: 'Something went wrong. Please try again or email support@example-store.com!', csatQ: 'Was this helpful?', csatUp: '👍', csatDown: '👎', csatThanksUp: 'Glad I could help! 😊', csatThanksDown: 'Thanks for the feedback! We\'ll keep improving.', attachTitle: 'Attach image', uploading: 'Uploading image...', uploadError: 'Sorry, image upload failed. Please try again!', fileTooBig: 'File too large (max 10 MB).', notImage: 'Only images can be uploaded.', imgSent: 'Image sent.', askEmail: 'Please provide your email address so we can get back to you:', emailInvalid: 'That doesn\'t look like a valid email. Please try again!', emailReceived: 'Thank you! Email forwarded to customer service, we\'ll be in touch soon.', anythingElse: 'Would you like to add anything else?', anythingElseYes: 'Yes, I want to add', anythingElseNo: 'No, send it', sentToCS: 'Thank you! Your complaint has been forwarded to customer service, we\'ll respond by email soon. Have a great day! 🛍️' },
      de: { subtitle: 'Online-Kundenservice', reset: 'Neustart', close: 'Schließen', placeholder: 'Nachricht...', greeting: 'Hallo! Willkommen beim FashionStore-Kundenservice! Wie kann ich dir heute helfen?', chips: ['Rücksendung', 'Umtausch', 'Sonstiges'], noReply: 'Leider keine Antwort erhalten.', error: 'Etwas ist schiefgelaufen. Bitte versuche es erneut oder schreibe an support@example-store.com!', csatQ: 'War das hilfreich?', csatUp: '👍', csatDown: '👎', csatThanksUp: 'Freut mich, dass ich helfen konnte! 😊', csatThanksDown: 'Danke für dein Feedback! Wir verbessern uns stetig.', attachTitle: 'Bild anhängen', uploading: 'Bild wird hochgeladen...', uploadError: 'Bild-Upload fehlgeschlagen. Bitte erneut versuchen!', fileTooBig: 'Datei zu groß (max 10 MB).', notImage: 'Nur Bilder können hochgeladen werden.', imgSent: 'Bild gesendet.', askEmail: 'Bitte gib deine E-Mail-Adresse an, damit wir uns bei dir melden können:', emailInvalid: 'Das sieht nicht nach einer gültigen E-Mail aus. Bitte erneut versuchen!', emailReceived: 'Danke! E-Mail an den Kundenservice weitergeleitet, wir melden uns bald.', anythingElse: 'Möchtest du noch etwas hinzufügen?', anythingElseYes: 'Ja, ich möchte hinzufügen', anythingElseNo: 'Nein, senden', sentToCS: 'Danke! Deine Anfrage wurde an den Kundenservice weitergeleitet, wir antworten bald per E-Mail. Schönen Tag! 🛍️' },
      ro: { subtitle: 'Serviciu clienți online', reset: 'Restart', close: 'Închide', placeholder: 'Mesaj...', greeting: 'Bună! Bine ai venit la serviciul clienți FashionStore! Cu ce te pot ajuta?', chips: ['Retur', 'Schimb', 'Altele'], noReply: 'Ne pare rău, nu am primit răspuns.', error: 'Ceva nu a mers. Te rugăm încearcă din nou sau scrie la support@example-store.com!', csatQ: 'A fost util?', csatUp: '👍', csatDown: '👎', csatThanksUp: 'Mă bucur că am putut ajuta! 😊', csatThanksDown: 'Mulțumesc pentru feedback!' },
      sk: { subtitle: 'Online zákaznícky servis', reset: 'Reštart', close: 'Zatvoriť', placeholder: 'Správa...', greeting: 'Ahoj! Vitaj v zákazníckom servise FashionStore! Ako ti môžem dnes pomôcť?', chips: ['Vrátenie', 'Výmena', 'Iné'], noReply: 'Ľutujeme, neprišla žiadna odpoveď.', error: 'Niečo sa pokazilo. Skús to znova alebo napíš na support@example-store.com!', csatQ: 'Bolo to užitočné?', csatUp: '👍', csatDown: '👎', csatThanksUp: 'Rád som pomohol! 😊', csatThanksDown: 'Ďakujem za spätnú väzbu!' },
      cs: { subtitle: 'Online zákaznický servis', reset: 'Restart', close: 'Zavřít', placeholder: 'Zpráva...', greeting: 'Ahoj! Vítej v zákaznickém servisu FashionStore! Jak ti dnes mohu pomoci?', chips: ['Vrácení', 'Výměna', 'Jiné'], noReply: 'Bohužel jsme nedostali odpověď.', error: 'Něco se pokazilo. Zkus to znovu nebo napiš na support@example-store.com!', csatQ: 'Bylo to užitečné?', csatUp: '👍', csatDown: '👎', csatThanksUp: 'Rád jsem pomohl! 😊', csatThanksDown: 'Díky za zpětnou vazbu!' },
      pl: { subtitle: 'Obsługa klienta online', reset: 'Restart', close: 'Zamknij', placeholder: 'Wiadomość...', greeting: 'Cześć! Witaj w obsłudze klienta FashionStore! Jak mogę dziś pomóc?', chips: ['Zwrot', 'Wymiana', 'Inne'], noReply: 'Niestety brak odpowiedzi.', error: 'Coś poszło nie tak. Spróbuj ponownie lub napisz na support@example-store.com!', csatQ: 'Czy to było pomocne?', csatUp: '👍', csatDown: '👎', csatThanksUp: 'Cieszę się, że mogłem pomóc! 😊', csatThanksDown: 'Dziękuję za opinię!' },
      hr: { subtitle: 'Online korisnička podrška', reset: 'Restart', close: 'Zatvori', placeholder: 'Poruka...', greeting: 'Bok! Dobrodošli u FashionStore korisničku podršku! Kako vam mogu pomoći?', chips: ['Povrat', 'Zamjena', 'Ostalo'], noReply: 'Nažalost nismo dobili odgovor.', error: 'Nešto je pošlo po zlu. Pokušajte ponovno ili pišite na support@example-store.com!', csatQ: 'Je li ovo bilo korisno?', csatUp: '👍', csatDown: '👎', csatThanksUp: 'Drago mi je što sam mogao pomoći! 😊', csatThanksDown: 'Hvala na povratnoj informaciji!' },
      sl: { subtitle: 'Spletna podpora strankam', reset: 'Ponastavi', close: 'Zapri', placeholder: 'Sporočilo...', greeting: 'Živjo! Dobrodošli pri FashionStore podpori! Kako vam lahko pomagam?', chips: ['Vračilo', 'Zamenjava', 'Drugo'], noReply: 'Žal nismo prejeli odgovora.', error: 'Nekaj je šlo narobe. Poskusite znova ali pišite na support@example-store.com!', csatQ: 'Je bilo to koristno?', csatUp: '👍', csatDown: '👎', csatThanksUp: 'Veseli me, da sem lahko pomagal! 😊', csatThanksDown: 'Hvala za povratne informacije!' },
      fr: { subtitle: 'Service client en ligne', reset: 'Redémarrer', close: 'Fermer', placeholder: 'Message...', greeting: 'Bonjour ! Bienvenue chez FashionStore ! Comment puis-je vous aider aujourd\u2019hui ?', chips: ['Retour', 'Échange', 'Autre'], noReply: 'Désolé, aucune réponse reçue.', error: 'Une erreur s\u2019est produite. Réessayez ou écrivez à support@example-store.com !', csatQ: 'Est-ce utile ?', csatUp: '👍', csatDown: '👎', csatThanksUp: 'Ravi d\u2019avoir pu aider ! 😊', csatThanksDown: 'Merci pour votre retour !' },
      es: { subtitle: 'Atención al cliente online', reset: 'Reiniciar', close: 'Cerrar', placeholder: 'Mensaje...', greeting: '¡Hola! Bienvenido al servicio de atención al cliente de FashionStore. ¿En qué puedo ayudarte hoy?', chips: ['Devolución', 'Cambio', 'Otro'], noReply: 'Lo siento, no se recibió respuesta.', error: 'Algo salió mal. Inténtalo de nuevo o escribe a support@example-store.com.', csatQ: '¿Fue útil?', csatUp: '👍', csatDown: '👎', csatThanksUp: '¡Me alegra haber podido ayudar! 😊', csatThanksDown: '¡Gracias por tu opinión!' },
      it: { subtitle: 'Servizio clienti online', reset: 'Riavvia', close: 'Chiudi', placeholder: 'Messaggio...', greeting: 'Ciao! Benvenuto nel servizio clienti FashionStore! Come posso aiutarti oggi?', chips: ['Reso', 'Cambio', 'Altro'], noReply: 'Spiacenti, nessuna risposta ricevuta.', error: 'Qualcosa è andato storto. Riprova o scrivi a support@example-store.com!', csatQ: 'È stato utile?', csatUp: '👍', csatDown: '👎', csatThanksUp: 'Felice di aver aiutato! 😊', csatThanksDown: 'Grazie per il feedback!' }
    };
    const t = I18N[LANG] || I18N.en;

    // Session ID: oldalváltás között megmarad, beszélgetés végén (Újraindítás) új ID
    function sbNewSessionId() {
      return 'sb_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
    }
    let SESSION_ID = sessionStorage.getItem('sb_session_id');
    if (!SESSION_ID) {
      SESSION_ID = sbNewSessionId();
      sessionStorage.setItem('sb_session_id', SESSION_ID);
    }
    // Shopify-ból átadott kontextus (theme.liquid-ben töltjük)
    const SHOPIFY_CTX = window.SB_SHOPIFY_CTX || {};

    // i18n attribútumokat alkalmazzuk a DOM-ra
    document.querySelectorAll('[data-i18n]').forEach(el => { const k = el.getAttribute('data-i18n'); if (t[k]) el.textContent = t[k]; });
    document.querySelectorAll('[data-i18n-title]').forEach(el => { const k = el.getAttribute('data-i18n-title'); if (t[k]) el.title = t[k]; });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { const k = el.getAttribute('data-i18n-placeholder'); if (t[k]) el.placeholder = t[k]; });
    document.getElementById('sb-chat-bubble').setAttribute('aria-label', t.subtitle);

    let messages = [];
    let started = false;

    function sbEscape(s) {
      return String(s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function sbLinkify(text) {
      const escaped = sbEscape(text);
      const urlRegex = /(https?:\/\/[^\s<>"']+)/g;
      return escaped
        .replace(urlRegex, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>')
        .replace(/\n/g, '<br>');
    }
    // Chip gombok kibányászása a válaszból: [CHIPS: A | B | C]
    // Rugalmas: nem csak a szöveg legvégén keres, és kezeli a ] utáni idézőjelet/whitespace-t.
    function sbParseChips(text) {
      const m = text.match(/\[CHIPS:\s*([^\]]+)\]/i);
      if (!m) return { text: text, chips: null };
      const chips = m[1].split('|').map(s => s.trim()).filter(Boolean).slice(0, 4);
      // A teljes [CHIPS:...] jelölést kivágjuk, majd a végén maradt idézőjelet/whitespace-t is.
      let cleanText = text.replace(/\[CHIPS:\s*[^\]]+\]/i, '').trim();
      cleanText = cleanText.replace(/["'\u201c\u201d\s]+$/, '').trim();
      return { text: cleanText, chips: chips.length ? chips : null };
    }
    function sbToggle() {
      const win = document.getElementById('sb-chat-window');
      win.classList.toggle('open');
      if (win.classList.contains('open') && !started) {
        started = true;
        setTimeout(() => sbBotMsg(t.greeting, t.chips), 500);
      }
    }
    function sbReset() {
      messages = [];
      started = false;
      // Új beszélgetés = új session_id
      SESSION_ID = sbNewSessionId();
      sessionStorage.setItem('sb_session_id', SESSION_ID);
      document.getElementById('sb-messages').innerHTML = '';
      setTimeout(() => sbBotMsg(t.greeting, t.chips), 300);
      started = true;
    }
    function sbBotMsg(text, chips, showCsat) {
      const container = document.getElementById('sb-messages');
      const div = document.createElement('div');
      div.className = 'sb-msg bot';
      div.innerHTML = '<div class="sb-bubble">' + sbLinkify(text) + '</div>';
      if (chips && chips.length) {
        const chipDiv = document.createElement('div');
        chipDiv.className = 'sb-chips';
        chips.forEach(c => {
          const btn = document.createElement('button');
          btn.className = 'sb-chip';
          btn.textContent = c;
          btn.onclick = () => sbUserInput(c);
          chipDiv.appendChild(btn);
        });
        div.appendChild(chipDiv);
      }
      // CSAT gombok — csak valódi bot válaszoknál, nem az üdvözlőnél
      if (showCsat) {
        const csatDiv = document.createElement('div');
        csatDiv.className = 'sb-csat';
        const csatId = 'csat_' + Date.now();
        csatDiv.innerHTML =
          '<span class="sb-csat-q">' + sbEscape(t.csatQ) + '</span>' +
          '<button class="sb-csat-btn" data-val="1" onclick="sbSendCsat(1,\'' + csatId + '\')">' + t.csatUp + '</button>' +
          '<button class="sb-csat-btn" data-val="0" onclick="sbSendCsat(0,\'' + csatId + '\')">' + t.csatDown + '</button>';
        csatDiv.id = csatId;
        div.appendChild(csatDiv);
      }
      container.appendChild(div);
      container.scrollTop = container.scrollHeight;
    }

    function sbSendCsat(val, csatId) {
      // Gombok helyett köszönő üzenet
      const csatDiv = document.getElementById(csatId);
      if (!csatDiv) return;
      const thanksText = val === 1 ? t.csatThanksUp : t.csatThanksDown;
      csatDiv.innerHTML = '<span class="sb-csat-thanks">' + sbEscape(thanksText) + '</span>';

      // Elküldés Make webhookra — külön CSAT payload
      fetch(MAKE_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          csat: val,
          session_id: SESSION_ID,
          language: LANG,
          page_url: window.location.href,
          customer_email: SHOPIFY_CTX.customer_email || '',
          timestamp: new Date().toISOString(),
          message: '__csat__'  // jelzi Make-nek hogy ez CSAT, nem rendes üzenet
        })
      }).catch(() => {}); // csendben hibázhat, nem kritikus
    }

    // ── KÉPMEGJELENÍTÉS A CHATBEN ──
    function sbImageMsg(url, isUser) {
      const container = document.getElementById('sb-messages');
      const div = document.createElement('div');
      div.className = 'sb-msg ' + (isUser ? 'user' : 'bot');
      const img = document.createElement('img');
      img.className = 'sb-img';
      img.src = url;
      img.onclick = () => window.open(url, '_blank', 'noopener,noreferrer');
      div.appendChild(img);
      container.appendChild(div);
      container.scrollTop = container.scrollHeight;
    }

    // ── KÉP FELTÖLTÉSE CLOUDINARY-RA ──
    async function sbFileSelected(e) {
      const file = e.target.files && e.target.files[0];
      // Reset input, hogy ugyanazt a fájlt újra ki lehessen választani
      e.target.value = '';
      if (!file) return;

      // Validáció
      if (!file.type.startsWith('image/')) {
        sbBotMsg(t.notImage);
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        sbBotMsg(t.fileTooBig);
        return;
      }

      // "Feltöltés folyamatban" jelző
      sbTyping();

      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', CLOUDINARY_PRESET);

        const response = await fetch(CLOUDINARY_URL, {
          method: 'POST',
          body: formData
        });
        const data = await response.json();

        sbRemoveTyping();

        if (!data.secure_url) {
          sbBotMsg(t.uploadError);
          return;
        }

        // Kép megjelenítése a user oldalán
        sbImageMsg(data.secure_url, true);

        // Eltároljuk az emailhez
        uploadedImages.push({ url: data.secure_url, filename: file.name });

        // Üzenetet küldünk Claude-nak: 'kép feltöltve' + URL
        messages.push({ role: 'user', content: '[KÉP_FELTÖLTVE] ' + data.secure_url });

        // Megkérdezzük: szeretnél még valamit hozzátenni?
        setTimeout(() => {
          sbBotMsg(t.anythingElse, [t.anythingElseYes, t.anythingElseNo]);
        }, 600);

      } catch (err) {
        console.error('Cloudinary upload error:', err);
        sbRemoveTyping();
        sbBotMsg(t.uploadError);
      }
    }

    // ── EMAIL VALIDÁCIÓ ──
    function sbIsEmail(s) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
    }

    // ── EMAIL KÜLDÉSE AZ ÜGYFÉLSZOLGÁLATNAK ──
    function sbSendToCustomerService(customerEmail) {
      // Make webhookra küldjük, ott egy ág kap egy email modult
      fetch(MAKE_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: '__send_to_cs__',
          session_id: SESSION_ID,
          language: LANG,
          page_url: window.location.href,
          customer_email: customerEmail,
          conversation_history: messages,
          uploaded_images: uploadedImages,
          timestamp: new Date().toISOString()
        })
      }).catch(() => {});

      // Reset
      uploadedImages = [];
      awaitingEmail = false;

      setTimeout(() => sbBotMsg(t.sentToCS), 400);
    }
    function sbUserMsg(text) {
      const container = document.getElementById('sb-messages');
      const div = document.createElement('div');
      div.className = 'sb-msg user';
      const bubble = document.createElement('div');
      bubble.className = 'sb-bubble';
      bubble.textContent = text;
      div.appendChild(bubble);
      container.appendChild(div);
      container.scrollTop = container.scrollHeight;
    }
    function sbTyping() {
      const container = document.getElementById('sb-messages');
      const div = document.createElement('div');
      div.className = 'sb-msg bot';
      div.id = 'sb-typing';
      div.innerHTML = '<div class="sb-typing"><div class="sb-dot"></div><div class="sb-dot"></div><div class="sb-dot"></div></div>';
      container.appendChild(div);
      container.scrollTop = container.scrollHeight;
    }
    function sbRemoveTyping() {
      const tEl = document.getElementById('sb-typing');
      if (tEl) tEl.remove();
    }
    async function sbSend() {
      const input = document.getElementById('sb-input');
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      sbUserInput(text);
    }
    async function sbUserInput(text) {
      sbUserMsg(text);

      // ── REKLAMÁCIÓ FLOW SPECIÁLIS KEZELÉSEK ──

      // 1. "Nem, küldjük el" chip — befejezzük a reklamációt
      if (uploadedImages.length > 0 && text === t.anythingElseNo) {
        // Van email cím?
        const email = SHOPIFY_CTX.customer_email || '';
        if (email && sbIsEmail(email)) {
          sbSendToCustomerService(email);
        } else {
          awaitingEmail = true;
          setTimeout(() => sbBotMsg(t.askEmail), 400);
        }
        return;
      }

      // 2. "Igen, hozzáadnék" chip — folytatjuk a beszélgetést
      if (uploadedImages.length > 0 && text === t.anythingElseYes) {
        messages.push({ role: 'user', content: text });
        setTimeout(() => sbBotMsg('OK, hallgatlak. Írd le vagy küldj még képet!'), 400);
        return;
      }

      // 3. Email cím megadása
      if (awaitingEmail) {
        if (sbIsEmail(text)) {
          sbSendToCustomerService(text);
        } else {
          setTimeout(() => sbBotMsg(t.emailInvalid), 400);
        }
        return;
      }

      // ── NORMÁL FLOW ──
      messages.push({ role: 'user', content: text });
      sbTyping();
      try {
        const response = await fetch(MAKE_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            conversation_history: messages,
            language: LANG,
            page_url: window.location.href,
            session_id: SESSION_ID,
            customer_email: SHOPIFY_CTX.customer_email || '',
            page_type: SHOPIFY_CTX.page_type || '',
            cart_count: SHOPIFY_CTX.cart_count || 0,
            timestamp: new Date().toISOString()
          })
        });
        const rawText = await response.text();
        let reply = t.noReply;
        try {
          const match = rawText.match(/"reply"\s*:\s*"([\s\S]*?)(?:"\s*\}|"\s*,)/);
          if (match && match[1]) {
            reply = match[1].replace(/\\n/g, '\n').replace(/\\t/g, ' ').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
          } else {
            const data = JSON.parse(rawText.trim().replace(/^\uFEFF/, ''));
            reply = data.reply || data.message || data.text || reply;
          }
        } catch (parseErr) {
          console.error('Parse error:', parseErr);
        }
        messages.push({ role: 'assistant', content: reply });
        sbRemoveTyping();
        if (reply.trim() !== '[API_CALL]') {
          const parsed = sbParseChips(reply);
          sbBotMsg(parsed.text, parsed.chips, true);
        }
      } catch(e) {
        console.error('Fetch error:', e);
        sbRemoveTyping();
        sbBotMsg(t.error);
      }
    }

    // Globálissá tesszük, hogy az onclick attribútumok elérjék
    window.sbToggle = sbToggle;
    window.sbReset = sbReset;
    window.sbSend = sbSend;
    window.sbSendCsat = sbSendCsat;
    window.sbFileSelected = sbFileSelected;

    // ── PROAKTÍV TRIGGERS ──────────────────────────────
    // Csak egyszer session-önként, csak ha a chat még nem volt megnyitva
    (function() {
      const TRIGGER_KEY = 'sb_trigger_shown';
      if (sessionStorage.getItem(TRIGGER_KEY)) return; // már volt ebben a sessionben

      const url = window.location.href;
      const path = window.location.pathname;

      // Oldal-specifikus trigger konfiguráció
      const triggers = [
        { match: () => path.includes('/apps/return_prime') || url.includes('return_prime'), delay: 20000, text: { hu: 'Segíthetek a visszaküldéssel? 🔄', en: 'Can I help with your return? 🔄', de: 'Kann ich bei der Rücksendung helfen? 🔄', default: 'Can I help with your return? 🔄' } },
        { match: () => path === '/cart' || path.includes('/cart'), delay: 15000, text: { hu: 'Kérdésed van rendelés előtt? 🛍️', en: 'Questions before ordering? 🛍️', de: 'Fragen vor der Bestellung? 🛍️', default: 'Questions before ordering? 🛍️' } },
        { match: () => path.includes('/products/'), delay: 40000, text: { hu: 'Segíthetek a méretválasztásban? 👗', en: 'Need help with sizing? 👗', de: 'Hilfe bei der Größenwahl? 👗', default: 'Need help with sizing? 👗' } },
        { match: () => path.includes('/collections/'), delay: 50000, text: { hu: 'Segíthetek megtalálni a megfelelő darabot? ✨', en: 'Help finding the right piece? ✨', de: 'Hilfe beim Finden des richtigen Stücks? ✨', default: 'Help finding the right piece? ✨' } },
        { match: () => true, delay: 60000, text: { hu: 'Szia! Miben segíthetek? 😊', en: 'Hi! How can I help you? 😊', de: 'Hallo! Wie kann ich helfen? 😊', default: 'Hi! How can I help? 😊' } },
      ];

      // Melyik trigger illik erre az oldalra?
      const trigger = triggers.find(tr => tr.match());
      if (!trigger) return;

      // Lokalizált szöveg
      const msg = trigger.text[LANG] || trigger.text.default;

      // Tooltip elem létrehozása
      function createTooltip() {
        const tip = document.createElement('div');
        tip.id = 'sb-tooltip';
        tip.setAttribute('role', 'tooltip');
        tip.innerHTML = `
          <div id="sb-tooltip-inner">
            <button id="sb-tooltip-close" onclick="document.getElementById('sb-tooltip').remove()" aria-label="Bezárás">×</button>
            <p id="sb-tooltip-text"></p>
          </div>
          <div id="sb-tooltip-arrow"></div>
        `;
        document.body.appendChild(tip);

        // Szöveg beállítása textContent-tel (XSS biztonságos)
        document.getElementById('sb-tooltip-text').textContent = msg;

        // Kattintásra megnyitja a chatet és eltünteti a tooltipet
        document.getElementById('sb-tooltip-inner').addEventListener('click', function(e) {
          if (e.target.id === 'sb-tooltip-close') return;
          tip.remove();
          sbToggle();
        });

        // 8 mp után automatikusan eltűnik
        setTimeout(() => { if (tip.parentNode) tip.remove(); }, 8000);
      }

      // Trigger időzítő — nem indul el ha a chat már nyitva van
      const timerId = setTimeout(() => {
        const win = document.getElementById('sb-chat-window');
        if (win && win.classList.contains('open')) return; // már nyitva van
        if (sessionStorage.getItem(TRIGGER_KEY)) return;
        sessionStorage.setItem(TRIGGER_KEY, '1');
        createTooltip();
      }, trigger.delay);

      // Ha a vásárló maga nyitja meg a chatet, töröljük a timert
      const origToggle = window.sbToggle;
      window.sbToggle = function() {
        clearTimeout(timerId);
        const tip = document.getElementById('sb-tooltip');
        if (tip) tip.remove();
        origToggle();
      };

    })();
  })();