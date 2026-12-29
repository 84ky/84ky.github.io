# Configurazione di Request a review

## Architettura

Il modulo è una pagina statica che usa HTML, CSS e JavaScript senza build. La data
iniziale è quella locale del browser. L’anteprima si aggiorna durante la
compilazione e usa la data selezionata. Nome e cognome vengono normalizzati
solo per il nome del file, mentre il corpo dell’e-mail mantiene i valori
inseriti. I tipi Paper, Thesis, Journal, Article e Abstract sono trasmessi come
`PAPER`, `TESI`, `JOURNAL`, `ARTICLE` e `ABSTRACT`. Lo stesso valore
compare all’inizio del nome del PDF e dell’oggetto dell’e-mail.

Il browser verifica che sia selezionato un solo PDF, controlla il nome, il tipo
MIME quando disponibile, i primi cinque byte e la dimensione, fino a
10.000.000 byte. JavaScript usa `File` e `DataTransfer` per sostituire
l’allegato con una copia dagli stessi byte. Il browser invia il modulo con un
POST nativo `multipart/form-data`. FormSubmit riceve il PDF nel campo
`attachment`, l’oggetto in `_subject` e i sei valori da mostrare nel corpo
dell’e-mail. Sono configurati il campo honeypot `_honey` e il CAPTCHA
predefinito del servizio.

Il POST apre una nuova scheda per FormSubmit e per il successivo reindirizzamento.
La scheda originale conserva in memoria i campi e il PDF e disabilita il pulsante
di invio. Se la nuova scheda non si apre o il servizio mostra un errore,
**Enable retry** riabilita **Submit document**. Il modulo non salva i documenti
nel browser o nel repository. Il selettore del tema usa la preferenza del sito
già memorizzata dal browser.

## File

- `request-a-review.html` contiene il modulo, la configurazione di FormSubmit e
  l’informativa.
- `js/request-a-review.js` inizializza la data e gestisce anteprima,
  validazione, rinominazione e ripetizione dell’invio.
- `document-submitted.html` è la pagina statica di conferma.
- `css/style.css` contiene gli stili del modulo e della conferma.
- `js/theme.js` mostra il selettore del tema in inglese nelle pagine inglesi.
- `index.html`, `works.html`, `events.html`, `blog.html`, `bio.html`,
  `commissions.html`, `research.html`, `project-01.html`, `project-02.html`
  e `project-03.html` includono il link nel menu principale.

## Pubblicazione e attivazione

1. Verifica gli aspetti di privacy elencati sotto prima di aprire il modulo al
   pubblico. Pubblica i file dalla sorgente configurata in **Settings → Pages**.
   Il repository `84ky/84ky.github.io` identifica un sito utente alla radice.
   Visita la pagina pubblicata e verifica l’URL indicato in Pages.
2. Controlla che `_url` contenga l’indirizzo pubblico del modulo
   (`https://84ky.github.io/request-a-review.html`) e che `_next` punti a
   `https://84ky.github.io/document-submitted.html`. Il campo `_url` comunica
   a FormSubmit il percorso completo anche quando il browser trasmette solo
   il dominio nell’header `Referer`. Se cambia il dominio o il percorso di
   pubblicazione, aggiorna entrambi i campi con gli URL pubblici completi.
3. Apri **Request a review** dal sito pubblicato e invia un PDF fittizio privo
   di dati reali. Completa il CAPTCHA se richiesto. Se il modulo richiede
   l’attivazione, apri il messaggio ricevuto da FormSubmit nella casella
   `michele.lorusso@studenti.consba.it` e segui il collegamento di conferma.
   Controlla anche la cartella spam. Dopo l’attivazione ripeti l’invio con un
   PDF fittizio. Il servizio non conserva gli allegati degli invii che
   precedono l’attivazione.

[Documentazione FormSubmit](https://formsubmit.co/documentation) ·
[Guida FormSubmit](https://formsubmit.co/help) ·
[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

### Errore HTTP 500

Per provare l’invio, apri la [pagina pubblica di Request a review](https://84ky.github.io/request-a-review.html),
compila il modulo con dati fittizi, allega un PDF di prova e usa
**Submit document**. Il browser invia il POST multipart all’indirizzo
configurato in `action`. Aprire `action` dalla barra degli indirizzi genera
una richiesta GET. La pagina **Form should POST** di FormSubmit invita a
usare il modulo per provare l’invio.

Se il 500 compare dopo **Submit document**, torna alla scheda del modulo. I
dati e il PDF sono ancora disponibili. In caso di errore persistente durante
il POST o il CAPTCHA, segnala a FormSubmit l’URL pubblico del modulo, l’ora
e la fase in cui compare l’errore. Usa dati fittizi per riprodurlo.
[Supporto FormSubmit](https://formsubmit.co/support)

### Uso dell’identificativo anonimo

La conferma di FormSubmit fornisce un identificativo pubblico per l’endpoint.
Nel solo attributo `action` del modulo in `request-a-review.html`, sostituisci
`https://formsubmit.co/michele.lorusso@studenti.consba.it` con
`https://formsubmit.co/IDENTIFICATIVO`, usando il valore ricevuto. Pubblica la
modifica e ripeti il test con un PDF fittizio. L’identificativo evita di
esporre l’indirizzo nell’HTML pubblicato dopo la sostituzione. L’indirizzo può
restare visibile nella cronologia Git e in questo documento.

### Verifica della consegna

1. Inserisci `Mario` come nome, `De Luca` come cognome, **Thesis** come tipo
   e `2026-12-27` come data. Allega un PDF fittizio con un nome iniziale
   diverso, per esempio `sample.PDF`. Verifica l’anteprima
   `TESI_DeLucaMario_20261227.pdf`.
2. Spunta la casella dell’informativa, invia e completa il CAPTCHA se compare.
   Verifica che il servizio reindirizzi a **Document submitted** e che
   **Back to homepage** apra la homepage.
3. Apri l’e-mail ricevuta. Verifica l’oggetto `TESI_DeLucaMario_20261227`, i
   campi del modulo e il nome nel corpo. Verifica che il messaggio contenga un
   vero allegato PDF denominato `TESI_DeLucaMario_20261227.pdf`. Scarica
   l’allegato dalla casella e confrontalo con il file fittizio originale usando
   `cmp sample.PDF TESI_DeLucaMario_20261227.pdf`.

## Limiti tecnici

- I controlli JavaScript sui PDF possono essere aggirati. GitHub Pages non
  fornisce un backend per convalidare gli upload lato server. La firma iniziale
  da sola non dimostra che un PDF sia integro o privo di contenuti malevoli.
- Il modulo richiede un browser con JavaScript e supporto per `File` e
  l’assegnazione di `DataTransfer.files` al campo di caricamento.
- Gli errori di rete, l’attivazione e il CAPTCHA sono gestiti nella scheda
  aperta per FormSubmit. La scheda con il modulo non può leggere l’esito di
  una pagina esterna. In caso di esito incerto, controlla la risposta prima
  di ripetere l’invio, che può generare un duplicato. Chiudendo o ricaricando
  il modulo si può perdere la selezione del file.
- La conferma è una pagina statica accessibile anche tramite il suo URL. Il
  reindirizzamento indica che il servizio ha completato il flusso di invio.
  La ricezione dell’e-mail e del PDF va verificata nella casella destinataria.

## Privacy da verificare prima della pubblicazione

L’informativa locale identifica il destinatario, la finalità, FormSubmit e
Google reCAPTCHA. Nel repository non è presente una privacy policy del sito
da collegare. Il titolare deve verificare e integrare l’informativa secondo
il proprio trattamento effettivo, inclusi i seguenti punti.

- Identità e contatti del titolare, finalità, base giuridica applicabile e
  modalità per esercitare i diritti.
- Ruoli e condizioni di FormSubmit, del fornitore della posta e di Google
  reCAPTCHA, inclusi eventuali accordi, trasferimenti e impiego di cookie.
- Tempi di conservazione, accessi e cancellazione dei dati e dei PDF nella
  casella e presso i fornitori. FormSubmit documenta una conservazione di
  30 giorni per le richieste nell’archivio e l’esclusione degli allegati da
  tale archivio. Verifica le condizioni applicabili al trattamento completo.
- Eventuali istruzioni a chi invia materiale confidenziale o documenti con
  dati di terzi e integrazione con l’informativa generale se disponibile.

La casella nel modulo registra soltanto la presa visione durante la
compilazione. Il suo valore non è trasmesso con il modulo.

[Condizioni e informativa di FormSubmit](https://formsubmit.co/privacy.pdf) ·
[Documentazione sull’archivio](https://formsubmit.co/documentation)
