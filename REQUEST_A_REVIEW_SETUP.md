# Configurazione di Request a review

## Architettura

Il modulo è ospitato su GitHub Pages. JavaScript inizializza la data locale,
aggiorna l’anteprima del nome e valida un singolo PDF fino a 5.000.000 byte.
I controlli verificano estensione, MIME quando disponibile, dimensione e firma
iniziale. L’allegato viene rinominato con File e DataTransfer, mantenendo
gli stessi byte. Il browser invia il PDF rinominato e i campi del modulo in
un POST nativo multipart/form-data a Jotform.

Paper, Thesis, Journal, Article e Abstract usano rispettivamente i prefissi
PAPER, TESI, JOURNAL, ARTICLE e ABSTRACT. Nome e cognome sono normalizzati
solo per il nome del PDF e l’oggetto dell’e-mail. Il corpo dell’e-mail usa i
valori inseriti. Jotform riceve separatamente il nome del PDF e l’oggetto
senza estensione.

La richiesta si apre in una nuova scheda. Se il servizio mostra un errore,
la scheda originale conserva i campi e il PDF in memoria. **Enable retry**
riabilita l’invio e carica un nuovo codice di verifica senza richiedere un
nuovo caricamento del documento.

## Configurazione di Jotform

Il sito è collegato a un modulo Jotform Classic. L’action, il formID e i nomi
dei campi nell’HTML provengono dal modulo collegato. Se il modulo viene
sostituito, esporta nuovamente **Publish → Embed → Source Code** e aggiorna
questi valori, mantenendo gli ID HTML usati dallo script.

| Campo | Tipo e configurazione in Jotform |
| --- | --- |
| First name, Last name | Due campi Short Text obbligatori |
| Document type | Dropdown obbligatorio con PAPER, TESI, JOURNAL, ARTICLE e ABSTRACT. Sul sito restano visibili le etichette inglesi |
| Document date | Short Text obbligatorio che riceve la data in formato YYYY-MM-DD dal selettore del sito |
| Notes | Long Text facoltativo |
| Upload PDF | Un file, estensione PDF, dimensione massima di 5.000 KB e campo obbligatorio |
| I have read the privacy notice. | Casella obbligatoria di presa visione |
| Generated filename, Review subject | Due campi Short Text nascosti con i valori calcolati dal sito |
| CAPTCHA Verification | JotCAPTCHA obbligatorio, integrato nel sito con gli script del modulo Classic |

La notifica Jotform è configurata per michele.lorusso@studenti.consba.it.
L’oggetto usa **Review subject** e il corpo contiene i campi della richiesta.
**Send File Uploads as Attachments** è attivo. **Attach PDF**, che genererebbe
un secondo allegato con i dati del modulo, resta disattivato.

### Pagina di conferma

Dopo l’invio Jotform mostra **Document submitted**, il messaggio di conferma
e il pulsante **Back to homepage**. Per mostrare la pagina statica del sito
al posto della conferma ospitata, apri il builder e in **Settings →
Thank You Page** configura il reindirizzamento a
https://84ky.github.io/document-submitted.html. Usa il reindirizzamento
normale senza abilitare l’inoltro dei dati alla pagina di conferma.
[Builder di Request a review](https://www.jotform.com/build/263623252236049)

### CAPTCHA e pubblicazione

Il sito carica il codice di verifica dagli script Jotform. **New code** carica
una nuova sfida. Il browser invia il codice digitato e l’identificativo della
sfida con il PDF. Jotform verifica la risposta. Il sito include anche
il campo honeypot. Se il campo CAPTCHA viene sostituito nel builder,
aggiorna gli attributi del campo e gli script usando l’esportazione Classic.

Verifica le impostazioni di privacy e prova il flusso con un PDF fittizio
prima di accettare richieste reali su GitHub Pages.

[Esportazione HTML Jotform](https://www.jotform.com/help/104-how-to-get-the-full-source-code-of-your-form/) ·
[Caricamento file](https://www.jotform.com/help/332-how-to-create-file-upload-forms/) ·
[Allegati alle e-mail](https://www.jotform.com/help/all-about-jotform-attachments/) ·
[CAPTCHA](https://www.jotform.com/help/how-to-prevent-spam-form-submissions/) ·
[Pagina di conferma](https://www.jotform.com/help/38-redirecting-users-to-a-different-page/)

## Verifica della consegna

1. Inserisci Mario come nome, De Luca come cognome, Thesis come tipo e
   2026-12-27 come data. Allega un PDF fittizio denominato sample.PDF.
   L’anteprima deve essere TESI_DeLucaMario_20261227.pdf.
2. Spunta la casella dell’informativa, completa il CAPTCHA e invia. Controlla
   che venga mostrata la conferma **Document submitted** con il collegamento
   alla homepage.
3. Controlla la casella destinataria e lo spam. Verifica che il messaggio
   abbia oggetto TESI_DeLucaMario_20261227 e che contenga il PDF omonimo
   come allegato effettivo. Scaricalo ed esegui
   cmp sample.PDF TESI_DeLucaMario_20261227.pdf per confrontare i byte.
4. Ripeti la prova con un PDF fittizio vicino a 5 MB per verificare la
   consegna anche al limite del servizio. Prova anche un file oltre
   5.000.000 byte e verifica che il sito lo rifiuti prima dell’invio.

## Limiti tecnici e privacy

- I controlli JavaScript sui PDF possono essere aggirati. Jotform può limitare
  estensione, numero e dimensione dei file accettati. Una firma PDF iniziale
  valida non garantisce l’integrità o la sicurezza del documento.
- Jotform applica un limite complessivo di 5 MB agli allegati delle notifiche
  inviate dal mittente standard. Il piano gratuito prevede 100 MB di spazio
  e 100 invii mensili.
- Jotform conserva le richieste e i file nell’account. Prima della
  pubblicazione, verifica quali utenti possono accedervi, le politiche di
  conservazione e cancellazione, i servizi antispam coinvolti e l’informativa
  da mostrare a chi invia i documenti.
- La casella nel sito richiede la presa visione dell’informativa e Jotform
  registra la risposta. La pagina di conferma segnala l’esito del flusso
  di invio. La consegna dell’e-mail e del PDF va verificata nella casella
  destinataria.

[Prezzi e quote Jotform](https://www.jotform.com/pricing/) ·
[Informativa Jotform](https://www.jotform.com/privacy/)
