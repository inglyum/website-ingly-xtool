/* =====================================================================
   INGLY DESIGN — Ricevitore delle richieste del sito (Google Apps Script)
   ---------------------------------------------------------------------
   Riceve i preventivi e le iscrizioni dal sito e:
     1. li scrive in un Foglio Google (copia di sicurezza: nulla si perde);
     2. salva i file del cliente in una cartella privata del tuo Drive;
     3. ti manda un'email con tutti i dati, gli allegati e il link ai file;
     4. (facoltativo) manda al cliente una conferma di ricezione.
   Gira sul TUO account Google: nessuna chiave nel sito, nessun servizio
   esterno. L'email di destinazione è quella dell'account che pubblica lo
   script (non è scritta qui).
   Installazione: vedi LEGGIMI.md nella stessa cartella.
   ===================================================================== */

var VERSIONE = 1;
var NOME_CARTELLA = 'INGLY — Richieste dal sito';
var NOME_FOGLIO = 'INGLY — Registro richieste dal sito';
var MAX_FILE = 10;                         // file per richiesta
var MAX_BYTE_TOTALI = 10 * 1024 * 1024;    // 10 MB, come il sito
var MAX_ALLEGATI_EMAIL = 20 * 1024 * 1024; // oltre: solo link a Drive
var RISPOSTA_AL_CLIENTE = true;            // conferma automatica al cliente
var MAX_RISPOSTE_AL_GIORNO = 40;           // protegge la quota email di Google

var ETICHETTE = {
  tipoRichiesta: 'Tipo', nome: 'Nome', email: 'Email', telefono: 'Telefono',
  ragioneSociale: 'Ragione sociale', partitaIva: 'Partita IVA',
  descrizione: 'Richiesta', materiale: 'Materiale', quantita: 'Quantità',
  consegna: 'Consegna entro', budget: 'Budget', urgenza: 'Urgenza',
  linkGrafica: 'Link grafica'
};

function doGet() {
  return risposta_({ ok: true, servizio: 'ingly-ricevitore', versione: VERSIONE });
}

function doPost(e) {
  var dati;
  try {
    dati = JSON.parse((e && e.postData && e.postData.contents) || '');
  } catch (err) {
    return risposta_({ ok: false, errore: 'formato' });
  }
  if (!dati || typeof dati !== 'object') return risposta_({ ok: false, errore: 'formato' });
  /* trappola anti-spam: solo i robot compilano il campo nascosto */
  if (dati.honey) return risposta_({ ok: true, id: 'ok' });

  var tipo = ['preventivo', 'newsletter', 'prova'].indexOf(dati.tipo) >= 0 ? dati.tipo : 'preventivo';
  var lingua = dati.lingua === 'en' ? 'en' : 'it';
  var campi = pulisciCampi_(dati.campi);
  var emailCliente = emailValida_(campi.email) ? campi.email : '';
  var file = Array.isArray(dati.file) ? dati.file.slice(0, MAX_FILE) : [];
  if (tipo === 'newsletter' && !emailCliente) return risposta_({ ok: false, errore: 'email' });
  if (tipo !== 'newsletter' && !campi.descrizione && !campi.nome && !file.length) {
    return risposta_({ ok: false, errore: 'vuota' });
  }

  var lock = LockService.getScriptLock();
  lock.tryLock(25000);
  try {
    var adesso = new Date();
    var id = 'R' + Utilities.formatDate(adesso, 'Europe/Rome', 'yyMMdd-HHmmss') + '-' +
      Math.floor(Math.random() * 900 + 100);

    /* 1. file: prima letti, poi salvati su Drive. Se Drive è pieno o non
       risponde, la richiesta va avanti lo stesso: i file viaggiano nell'email. */
    var blob = [], totale = 0, cartellaUrl = '', statoDrive = file.length ? 'ok' : '';
    file.forEach(function (f, i) {
      if (!f || typeof f.dati !== 'string') return;
      var byte = Utilities.base64Decode(f.dati);
      if (totale + byte.length > MAX_BYTE_TOTALI) return;
      totale += byte.length;
      var nome = String(f.nome || ('file-' + (i + 1))).replace(/[^\w.\- ]+/g, '-').slice(0, 120);
      blob.push(Utilities.newBlob(byte, String(f.tipo || 'application/octet-stream').slice(0, 100), nome));
    });
    if (blob.length) {
      try {
        var sotto = cartella_().createFolder(id + ' · ' + (campi.nome || campi.email || 'senza nome').slice(0, 60));
        cartellaUrl = sotto.getUrl();
        blob.forEach(function (b) { sotto.createFile(b); });
      } catch (errDrive) {
        statoDrive = 'ERRORE: ' + String(errDrive).slice(0, 150);
      }
    }

    /* 2. registro nel Foglio (prima dell'email: anche se l'email fallisce, la richiesta resta) */
    var foglio = null, riga = 0, statoFoglio = 'ok';
    try {
      foglio = foglio_();
      riga = foglio.getLastRow() + 1;
      foglio.appendRow([
        adesso, id, tipo, campi.nome || '', emailCliente, campi.telefono || '',
        campi.descrizione || '', JSON.stringify(campi), blob.length, cartellaUrl || statoDrive,
        String(dati.pagina || '').slice(0, 300), lingua, ''
      ]);
    } catch (errFoglio) {
      foglio = null;
      statoFoglio = 'ERRORE: ' + String(errFoglio).slice(0, 150);
    }

    /* 3. email a te */
    var statoEmail = 'inviata';
    try {
      var oggetto = (tipo === 'newsletter' ? 'INGLY — nuova iscrizione newsletter' :
        tipo === 'prova' ? 'INGLY — richiesta di PROVA dal pannello' :
        String(dati.oggetto || 'INGLY — nuova richiesta di preventivo').slice(0, 120)) +
        (campi.nome ? ' · ' + campi.nome : '') + ' [' + id + ']';
      var opzioni = {
        to: Session.getEffectiveUser().getEmail(),
        subject: oggetto,
        htmlBody: corpoEmail_(id, tipo, campi, blob, cartellaUrl, dati.pagina, adesso) +
          (statoDrive.indexOf('ERRORE') === 0 || statoFoglio !== 'ok' ? '<p style="color:#b00">⚠️ Spazio Google pieno o servizio non disponibile: ' +
          esc_((statoDrive.indexOf('ERRORE') === 0 ? 'file non salvati su Drive (sono allegati qui). ' : '') + (statoFoglio !== 'ok' ? 'richiesta non scritta nel Foglio.' : '')) + '</p>' : ''),
        name: 'Sito INGLY DESIGN'
      };
      if (emailCliente) opzioni.replyTo = emailCliente;
      if (blob.length && totale <= MAX_ALLEGATI_EMAIL) opzioni.attachments = blob;
      MailApp.sendEmail(opzioni);
    } catch (errEmail) {
      statoEmail = 'ERRORE: ' + String(errEmail).slice(0, 200);
    }
    if (foglio) { try { foglio.getRange(riga, 13).setValue(statoEmail); } catch (x) {} }
    if (!foglio && statoEmail !== 'inviata') return risposta_({ ok: false, errore: 'salvataggio' });

    /* 4. conferma al cliente (testo fisso: nessuno può usarla per mandare messaggi suoi) */
    if (RISPOSTA_AL_CLIENTE && emailCliente && tipo !== 'prova' && puoiRispondere_(emailCliente)) {
      try {
        var t = testoConferma_(tipo, lingua, campi.nome, id);
        MailApp.sendEmail({ to: emailCliente, subject: t.oggetto, body: t.corpo, name: 'INGLY DESIGN' });
      } catch (errRisposta) { /* la richiesta è comunque registrata */ }
    }

    return risposta_({ ok: true, id: id, email: statoEmail === 'inviata' });
  } catch (err) {
    console.error(err);
    return risposta_({ ok: false, errore: 'interno' });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/* ---------- aiuti ---------- */
function risposta_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function emailValida_(v) {
  return /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(String(v || ''));
}
function pulisciCampi_(c) {
  var out = {};
  if (!c || typeof c !== 'object') return out;
  Object.keys(c).slice(0, 40).forEach(function (k) {
    var chiave = String(k).replace(/[^\w-]/g, '').slice(0, 60);
    if (!chiave || chiave.charAt(0) === '_') return;
    var v = String(c[k] == null ? '' : c[k]).trim().slice(0, 4000);
    if (v) out[chiave] = v;
  });
  return out;
}
function esc_(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function cartella_() {
  var p = PropertiesService.getScriptProperties();
  var id = p.getProperty('CARTELLA');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var c = DriveApp.createFolder(NOME_CARTELLA);
  p.setProperty('CARTELLA', c.getId());
  return c;
}
function foglio_() {
  var p = PropertiesService.getScriptProperties();
  var id = p.getProperty('FOGLIO');
  var ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create(NOME_FOGLIO);
    p.setProperty('FOGLIO', ss.getId());
    var s = ss.getSheets()[0];
    s.setName('Richieste');
    s.appendRow(['Data', 'Codice', 'Tipo', 'Nome', 'Email', 'Telefono', 'Richiesta',
      'Tutti i campi', 'N. file', 'Cartella file', 'Pagina', 'Lingua', 'Email a INGLY']);
    s.setFrozenRows(1);
    s.getRange(1, 1, 1, 13).setFontWeight('bold');
  }
  return ss.getSheets()[0];
}
function corpoEmail_(id, tipo, campi, blob, cartellaUrl, pagina, quando) {
  var righe = Object.keys(campi).map(function (k) {
    var v = esc_(campi[k]).replace(/\n/g, '<br>');
    if (k === 'email') v = '<a href="mailto:' + esc_(campi[k]) + '">' + v + '</a>';
    return '<tr><td style="padding:6px 10px;color:#666;vertical-align:top;white-space:nowrap">' +
      esc_(ETICHETTE[k] || k) + '</td><td style="padding:6px 10px">' + v + '</td></tr>';
  }).join('');
  var file = blob.length ? '<p><b>📎 ' + blob.length + ' file</b>: ' +
    blob.map(function (b) { return esc_(b.getName()); }).join(', ') +
    (cartellaUrl ? '<br><a href="' + esc_(cartellaUrl) + '">Apri la cartella su Google Drive</a>' : '') + '</p>' : '';
  return '<div style="font-family:Arial,sans-serif;font-size:14px;color:#222">' +
    '<h2 style="margin:0 0 8px">' + (tipo === 'newsletter' ? 'Nuova iscrizione alla newsletter' : 'Nuova richiesta dal sito') + '</h2>' +
    '<p style="color:#666;margin:0 0 12px">Codice ' + esc_(id) + ' · ' +
    esc_(Utilities.formatDate(quando, 'Europe/Rome', 'dd/MM/yyyy HH:mm')) + '</p>' +
    '<table style="border-collapse:collapse;border:1px solid #ddd">' + righe + '</table>' + file +
    (pagina ? '<p style="color:#888;font-size:12px">Inviata da: ' + esc_(String(pagina).slice(0, 300)) + '</p>' : '') +
    '<p style="color:#888;font-size:12px">Rispondi a questa email per scrivere direttamente al cliente.</p></div>';
}
function puoiRispondere_(email) {
  var cache = CacheService.getScriptCache();
  var chiave = 'r:' + email.toLowerCase();
  if (cache.get(chiave)) return false;               // max 1 conferma all'ora per indirizzo
  var p = PropertiesService.getScriptProperties();
  var oggi = Utilities.formatDate(new Date(), 'Europe/Rome', 'yyyyMMdd');
  var conta = p.getProperty('RISPOSTE_' + oggi);
  var n = conta ? +conta : 0;
  if (n >= MAX_RISPOSTE_AL_GIORNO) return false;
  p.setProperty('RISPOSTE_' + oggi, String(n + 1));
  cache.put(chiave, '1', 3600);
  return true;
}
function testoConferma_(tipo, lingua, nome, id) {
  var ciao = nome ? (lingua === 'en' ? 'Hi ' + nome + ',' : 'Ciao ' + nome + ',') : (lingua === 'en' ? 'Hi,' : 'Ciao,');
  if (tipo === 'newsletter') {
    return lingua === 'en'
      ? { oggetto: 'INGLY DESIGN — subscription confirmed', corpo: ciao + '\n\nthank you for subscribing to the INGLY DESIGN newsletter.\n\nINGLY DESIGN — Cesena\nhttps://inglydesign.it' }
      : { oggetto: 'INGLY DESIGN — iscrizione confermata', corpo: ciao + '\n\ngrazie per esserti iscritto alla newsletter di INGLY DESIGN.\n\nINGLY DESIGN — Cesena\nhttps://inglydesign.it' };
  }
  return lingua === 'en'
    ? { oggetto: 'INGLY DESIGN — we received your request (' + id + ')', corpo: ciao + '\n\nwe have received your request and any files you attached. We will reply as soon as possible.\nYour request code is ' + id + '.\n\nINGLY DESIGN — Cesena\nhttps://inglydesign.it' }
    : { oggetto: 'INGLY DESIGN — abbiamo ricevuto la tua richiesta (' + id + ')', corpo: ciao + '\n\nabbiamo ricevuto la tua richiesta e gli eventuali file allegati. Ti rispondiamo il prima possibile.\nIl codice della tua richiesta è ' + id + '.\n\nINGLY DESIGN — Cesena\nhttps://inglydesign.it' };
}

/* Esegui questa funzione UNA volta dall'editor (▶ Esegui) per dare i permessi
   e creare cartella e foglio. Ti arriva anche un'email di prova. */
function installa() {
  cartella_();
  foglio_();
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'INGLY — ricevitore delle richieste installato',
    'Il ricevitore funziona. Ora pubblicalo come App web (vedi LEGGIMI.md) e incolla l\'indirizzo nel pannello del sito.');
}
