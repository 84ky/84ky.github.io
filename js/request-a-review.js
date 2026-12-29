(() => {
  const maxPdfSize = 5_000_000;
  const pdfSignature = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-
  const form = document.getElementById('review-form');
  const fields = document.getElementById('review-fields');
  const firstName = document.getElementById('review-first-name');
  const lastName = document.getElementById('review-last-name');
  const documentType = document.getElementById('review-type');
  const documentDate = document.getElementById('review-date');
  const upload = document.getElementById('review-pdf');
  const selectedFile = document.getElementById('review-selected-file');
  const privacy = document.getElementById('review-privacy');
  const preview = document.getElementById('review-filename');
  const pdfStatus = document.getElementById('review-pdf-status');
  const submitButton = form.querySelector('button[type="submit"]');
  const submitStatus = document.getElementById('review-submit-status');
  const retryButton = document.getElementById('review-retry');
  const honeypot = document.getElementById('review-website');
  const subject = document.getElementById('review-subject');
  const filenameField = document.getElementById('review-filename-field');
  const captchaAnswer = document.getElementById('input_16');
  const captchaImage = document.getElementById('input_16_captcha');
  const captchaId = document.getElementById('input_16_captcha_id');
  const captchaReload = document.getElementById('review-captcha-reload');
  const captchaStatus = document.getElementById('review-captcha-status');
  const hasEndpoint = Boolean(
    form.getAttribute('action') && form.elements.namedItem('formID').value,
  );

  const requiredMessages = new Map([
    [firstName, 'Enter your first name.'],
    [lastName, 'Enter your last name.'],
    [documentType, 'Select a document type.'],
    [documentDate, 'Enter a valid document date.'],
    [upload, 'Select one PDF to upload.'],
    [privacy, 'Confirm that you have read the privacy notice.'],
    [captchaAnswer, 'Enter the verification code shown above.'],
  ]);
  let validatedPdf = null;
  let fileSelection = 0;
  let captchaLoadTimeout;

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
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date);

    firstName.setCustomValidity(
      firstName.value && !first ? 'Enter a first name with letters.' : '',
    );
    lastName.setCustomValidity(
      lastName.value && !last ? 'Enter a last name with letters.' : '',
    );
    documentType.setCustomValidity(type ? '' : requiredMessages.get(documentType));
    documentDate.setCustomValidity(
      date && !validDate ? 'Enter a date with a four-digit year.' : '',
    );

    const filename =
      first && last && type && validDate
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
    if (file.size > maxPdfSize) return 'The PDF must be 5 MB or smaller.';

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

  function showCaptchaLoadError() {
    clearTimeout(captchaLoadTimeout);
    captchaStatus.textContent = 'The verification code could not be loaded. Try New code.';
  }

  function loadCaptcha() {
    clearTimeout(captchaLoadTimeout);
    captchaId.value = '';
    captchaAnswer.value = '';
    captchaAnswer.setCustomValidity('');
    captchaImage.hidden = true;
    captchaImage.removeAttribute('src');
    captchaStatus.textContent = 'Loading verification code…';

    if (typeof window.JotForm?.initCaptcha !== 'function') {
      showCaptchaLoadError();
      return;
    }

    // Load the provider's challenge and its matching ID for the native POST.
    window.JotForm.initCaptcha(captchaAnswer.id);
    captchaLoadTimeout = setTimeout(showCaptchaLoadError, 10_000);
  }

  captchaImage.addEventListener('load', () => {
    if (!captchaId.value) return;
    clearTimeout(captchaLoadTimeout);
    captchaImage.hidden = false;
    captchaStatus.textContent = '';
  });
  captchaImage.addEventListener('error', showCaptchaLoadError);
  captchaReload.addEventListener('click', loadCaptcha);
  captchaAnswer.addEventListener('input', () => captchaAnswer.setCustomValidity(''));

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
    if (submitButton.disabled || honeypot.value) {
      event.preventDefault();
      return;
    }
    if (!captchaId.value || captchaImage.hidden || !captchaImage.naturalWidth) {
      event.preventDefault();
      captchaStatus.textContent = 'Load a verification code before submitting.';
      captchaReload.focus();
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

    subject.value = filename.slice(0, -4);
    filenameField.value = filename;
    submitButton.disabled = true;
    submitStatus.textContent =
      'Check the Jotform tab for the result. If the tab did not open or shows an error, enable a retry.';
    retryButton.hidden = false;
  });

  retryButton.addEventListener('click', () => {
    submitStatus.textContent = '';
    submitButton.disabled = false;
    loadCaptcha();
    captchaAnswer.focus();
    retryButton.hidden = true;
  });

  documentDate.value ||= localDateValue();
  updateFilename();
  document.getElementById('review-availability').hidden = hasEndpoint;
  document.getElementById('review-submit-help').hidden = !hasEndpoint;
  submitButton.disabled = !hasEndpoint;
  fields.disabled = false;
  if (hasEndpoint) loadCaptcha();
})();
