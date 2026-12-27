(() => {
  const maxPdfSize = 10_000_000;
  const pdfSignature = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-
  const form = document.getElementById('review-form');
  const fields = document.getElementById('review-fields');
  const firstName = form.elements.namedItem('First name');
  const lastName = form.elements.namedItem('Last name');
  const documentType = form.elements.namedItem('Document type');
  const documentDate = form.elements.namedItem('Document date');
  const upload = form.elements.namedItem('attachment');
  const selectedFile = document.getElementById('review-selected-file');
  const privacy = document.getElementById('review-privacy');
  const preview = document.getElementById('review-filename');
  const pdfStatus = document.getElementById('review-pdf-status');
  const submitButton = form.querySelector('button[type="submit"]');
  const submitStatus = document.getElementById('review-submit-status');
  const retryButton = document.getElementById('review-retry');

  const requiredMessages = new Map([
    [firstName, 'Enter your first name.'],
    [lastName, 'Enter your last name.'],
    [documentType, 'Select Paper or Thesis.'],
    [documentDate, 'Enter a valid document date.'],
    [upload, 'Select one PDF to upload.'],
    [privacy, 'Confirm that you have read the privacy notice.'],
  ]);
  let validatedPdf = null;
  let fileSelection = 0;

  function localDateValue() {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${today.getFullYear()}-${month}-${day}`;
  }

  function filenamePart(name) {
    const letters = name.trim().normalize('NFD').replace(/\p{M}/gu, '');
    const parts = letters.match(/\p{L}+/gu) ?? [];
    return parts
      .map((part) => {
        const word = part === part.toUpperCase() ? part.toLowerCase() : part;
        return word.replace(/^\p{L}/u, (initial) => initial.toUpperCase());
      })
      .join('');
  }

  function updateFilename() {
    const first = filenamePart(firstName.value);
    const last = filenamePart(lastName.value);
    const type = documentType.value;
    const date = documentDate.value;
    const validType = type === 'PAPER' || type === 'TESI';
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date);

    firstName.setCustomValidity(
      firstName.value && !first ? 'Enter a first name with letters.' : '',
    );
    lastName.setCustomValidity(
      lastName.value && !last ? 'Enter a last name with letters.' : '',
    );
    documentType.setCustomValidity(validType ? '' : requiredMessages.get(documentType));
    documentDate.setCustomValidity(
      date && !validDate ? 'Enter a date with a four-digit year.' : '',
    );

    const filename =
      first && last && validType && validDate
        ? `${type}_${last}${first}_${date.replace(/-/g, '')}.pdf`
        : '';
    preview.value = filename || preview.defaultValue;
    return filename;
  }

  async function pdfError(file) {
    if (!/\.pdf$/i.test(file.name)) return 'Choose a file with a .pdf extension.';
    if (file.type && file.type.toLowerCase() !== 'application/pdf') {
      return 'The selected file type must be application/pdf.';
    }
    if (file.size === 0) return 'The selected PDF is empty.';
    if (file.size > maxPdfSize) return 'The PDF must be 10 MB or smaller.';

    const header = new Uint8Array(await file.slice(0, pdfSignature.length).arrayBuffer());
    if (!pdfSignature.every((byte, index) => byte === header[index])) {
      return 'The selected file does not start with a valid PDF signature.';
    }
    return '';
  }

  function showPdfError(message) {
    upload.setCustomValidity(message);
    if (message) upload.setAttribute('aria-invalid', 'true');
    else upload.removeAttribute('aria-invalid');
    pdfStatus.textContent = message;
  }

  upload.addEventListener('change', async () => {
    const selection = ++fileSelection;
    validatedPdf = null;
    const file = upload.files[0];
    selectedFile.textContent = file?.name ?? 'No file selected';
    if (!file) {
      showPdfError('');
      return;
    }
    if (upload.files.length !== 1) {
      showPdfError(requiredMessages.get(upload));
      return;
    }

    showPdfError('');
    const checking = 'Checking the PDF. Please wait.';
    upload.setCustomValidity(checking);
    pdfStatus.textContent = checking;

    let message;
    try {
      message = await pdfError(file);
    } catch {
      message = 'The PDF could not be read. Select the file again or choose another PDF.';
    }
    if (selection !== fileSelection) return;
    if (!message) validatedPdf = file;
    showPdfError(message);
  });

  form.addEventListener(
    'invalid',
    ({ target }) => {
      if (!target.validity.customError && requiredMessages.has(target)) {
        const message = requiredMessages.get(target);
        if (target === upload) showPdfError(message);
        else target.setCustomValidity(message);
      }
    },
    true,
  );
  for (const field of [firstName, lastName, documentType, documentDate]) {
    field.addEventListener('input', updateFilename);
    field.addEventListener('change', updateFilename);
  }
  privacy.addEventListener('change', () => privacy.setCustomValidity(''));

  form.addEventListener('submit', (event) => {
    if (submitButton.disabled) {
      event.preventDefault();
      return;
    }

    const filename = updateFilename();
    if (!filename) {
      event.preventDefault();
      form.reportValidity();
      return;
    }
    if (upload.files.length !== 1 || upload.files[0] !== validatedPdf) {
      event.preventDefault();
      showPdfError('Select the PDF again so it can be checked before submitting.');
      upload.reportValidity();
      return;
    }

    try {
      // Replacing the input file makes the new name part of the native multipart POST.
      const renamed = new File([validatedPdf], filename, {
        type: 'application/pdf',
        lastModified: validatedPdf.lastModified,
      });
      const transfer = new DataTransfer();
      transfer.items.add(renamed);
      upload.files = transfer.files;
      if (upload.files[0]?.name !== filename) throw new Error('Could not replace the PDF');
      validatedPdf = upload.files[0];
      selectedFile.textContent = filename;
    } catch {
      event.preventDefault();
      showPdfError('The PDF could not be prepared. Select it again or try another browser.');
      upload.reportValidity();
      return;
    }

    form.elements.namedItem('_subject').value = filename.slice(0, -4);
    form.elements.namedItem('Generated filename').value = filename;
    submitButton.disabled = true;
    submitStatus.textContent =
      'Check the FormSubmit tab for the result. If the tab did not open or shows an error, enable a retry.';
    retryButton.hidden = false;
  });

  retryButton.addEventListener('click', () => {
    submitStatus.textContent = '';
    submitButton.disabled = false;
    submitButton.focus();
    retryButton.hidden = true;
  });

  documentDate.value ||= localDateValue();
  updateFilename();
  fields.disabled = false;
})();
