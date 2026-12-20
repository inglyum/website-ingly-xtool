# Ricevitore Google delle richieste del sito

Questo ricevitore fa arrivare **ogni preventivo e ogni iscrizione** del sito sull'account Google di INGLY:

- **email** con tutti i dati, i file allegati e il pulsante «Rispondi» che scrive direttamente al cliente;
- **cartella su Google Drive** («INGLY — Richieste dal sito») con i file del cliente, una sottocartella per richiesta;
- **Foglio Google** («INGLY — Registro richieste dal sito») con una riga per richiesta: è la copia di sicurezza, anche se un'email non partisse;
- **conferma al cliente** (testo fisso, al massimo 40 al giorno, una all'ora per indirizzo).

Gira sull'account Google di chi lo installa: niente servizi esterni e niente chiavi nel sito.

## Installazione (una volta sola, dal computer)

1. Apri <https://script.google.com/home/projects/create> con l'account Google che deve ricevere le richieste.
2. Cancella il testo presente e incolla tutto il contenuto di `Codice.gs`.
3. Rinomina il progetto «INGLY ricevitore» e salva.
4. Scegli la funzione **installa** e premi **▶ Esegui**. Google chiede i permessi:
   **Rivedi autorizzazioni** → il tuo account → **Avanzate** → **Vai a INGLY ricevitore** → **Consenti**.
   Arriva un'email «ricevitore installato».
5. **Esegui il deployment → Nuovo deployment** → tipo **App web**.
   Esegui come: **Me**. Chi può accedere: **Chiunque**. Premi **Esegui il deployment**.
6. Copia l'**URL dell'app web** (finisce con `/exec`).
7. Nel pannello del sito: **Contatti → 📥 Ricevitore Google** → incolla l'indirizzo →
   **Verifica collegamento** → **Invia richiesta di prova** → controlla la posta → **Pubblica**.

## Aggiornare il codice

Dopo una modifica: **Esegui il deployment → Gestisci deployment → ✏️ → Versione: Nuova versione**.
Così l'indirizzo `/exec` resta lo stesso e il sito non va toccato.

## Permessi chiesti da Google

- Gmail (invio email): per mandarti le richieste e la conferma al cliente.
- Google Drive: per salvare i file dei clienti nella cartella privata.
- Fogli Google: per il registro delle richieste.

La cartella e il foglio non sono condivisi con nessuno.
