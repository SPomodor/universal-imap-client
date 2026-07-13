const IMAP_PRESETS = {
  'gmail.com': { host: 'imap.gmail.com', port: 993, secure: true },
  'googlemail.com': { host: 'imap.gmail.com', port: 993, secure: true },
  'yahoo.com': { host: 'imap.mail.yahoo.com', port: 993, secure: true },
  'yandex.ru': { host: 'imap.yandex.ru', port: 993, secure: true },
  'ya.ru': { host: 'imap.yandex.ru', port: 993, secure: true },
  'mail.ru': { host: 'imap.mail.ru', port: 993, secure: true },
  'bk.ru': { host: 'imap.mail.ru', port: 993, secure: true },
  'inbox.ru': { host: 'imap.mail.ru', port: 993, secure: true },
  'list.ru': { host: 'imap.mail.ru', port: 993, secure: true },
  'outlook.com': { host: 'outlook.office365.com', port: 993, secure: true },
  'hotmail.com': { host: 'outlook.office365.com', port: 993, secure: true },
  'live.com': { host: 'outlook.office365.com', port: 993, secure: true },
  'icloud.com': { host: 'imap.mail.me.com', port: 993, secure: true },
  'rambler.ru': { host: 'imap.rambler.ru', port: 993, secure: true }
};

const FIRSTMAIL_SETTINGS = {
  host: 'imap.firstmail.ltd',
  port: 993,
  secure: true,
  smtpHost: 'smtp.firstmail.ltd',
  smtpPort: 465,
  smtpSecure: true
};
const FIRSTMAIL_DOMAINS = new Set(['bekommenmail.com']);
const NOTLETTERS_SETTINGS = {
  host: 'imap.notletters.com',
  port: 993,
  secure: true,
  smtpHost: 'smtp.notletters.com',
  smtpPort: 465,
  smtpSecure: true
};
const NOTLETTERS_DOMAINS = new Set(['notletters.com', 'notletters.ltd', 'notletters.net']);
const SMTP_PRESETS = {
  'gmail.com': { smtpHost: 'smtp.gmail.com', smtpPort: 465, smtpSecure: true },
  'googlemail.com': { smtpHost: 'smtp.gmail.com', smtpPort: 465, smtpSecure: true },
  'yahoo.com': { smtpHost: 'smtp.mail.yahoo.com', smtpPort: 465, smtpSecure: true },
  'yandex.ru': { smtpHost: 'smtp.yandex.ru', smtpPort: 465, smtpSecure: true },
  'ya.ru': { smtpHost: 'smtp.yandex.ru', smtpPort: 465, smtpSecure: true },
  'mail.ru': { smtpHost: 'smtp.mail.ru', smtpPort: 465, smtpSecure: true },
  'bk.ru': { smtpHost: 'smtp.mail.ru', smtpPort: 465, smtpSecure: true },
  'inbox.ru': { smtpHost: 'smtp.mail.ru', smtpPort: 465, smtpSecure: true },
  'list.ru': { smtpHost: 'smtp.mail.ru', smtpPort: 465, smtpSecure: true },
  'outlook.com': { smtpHost: 'smtp.office365.com', smtpPort: 587, smtpSecure: false },
  'hotmail.com': { smtpHost: 'smtp.office365.com', smtpPort: 587, smtpSecure: false },
  'live.com': { smtpHost: 'smtp.office365.com', smtpPort: 587, smtpSecure: false },
  'icloud.com': { smtpHost: 'smtp.mail.me.com', smtpPort: 587, smtpSecure: false },
  'rambler.ru': { smtpHost: 'smtp.rambler.ru', smtpPort: 465, smtpSecure: true }
};

const savedLanguage = localStorage.getItem('mailClientLanguage');
const initialLanguage = savedLanguage || window.mailApi.systemLanguage || 'en';

const state = {
  accounts: [],
  folders: [],
  messages: [],
  selectedAccountId: '',
  selectedFolderPath: '',
  selectedMessageUid: null,
  selectedMessage: null,
  quickPasswordPart: 'first',
  editingAccountId: '',
  accountProtocol: 'imap',
  pendingDeleteAccountId: '',
  pendingDeleteMessageUid: null,
  language: initialLanguage
};

const translations = {
  ru: {
    refresh: 'Обновить',
    close: 'Закрыть',
    accounts: 'Аккаунты',
    folders: 'Папки',
    addAccount: 'Добавить аккаунт',
    editAccount: 'Редактировать аккаунт',
    compose: 'Написать',
    accountSearch: 'Поиск аккаунта',
    mailSearch: 'Поиск по письмам',
    quickInput: 'Быстрый ввод',
    firstmailSettings: 'Настройки Firstmail',
    passwordPlaceholder: 'Пароль или app password',
    imapServer: 'IMAP сервер',
    port: 'Порт',
    smtpServer: 'SMTP сервер',
    smtpPort: 'SMTP порт',
    jmapSessionUrl: 'JMAP session URL',
    jmapAccountId: 'JMAP account ID',
    jmapIdentityId: 'JMAP identity ID',
    optionalPlaceholder: 'Необязательно',
    allowSelfSigned: 'Разрешить самоподписанный сертификат',
    test: 'Проверить',
    save: 'Сохранить',
    send: 'Отправить',
    subject: 'Тема',
    messageBody: 'Сообщение',
    error: 'Ошибка',
    notification: 'Уведомление',
    accountsEmpty: 'Аккаунты не добавлены',
    nothingFound: 'Ничего не найдено',
    selectAccount: 'Выберите аккаунт',
    foldersNotLoaded: 'Папки не загружены',
    messagesTitle: 'Письма',
    selectFolder: 'Выберите папку для загрузки писем',
    noMessages: 'Писем нет',
    messageNotSelectedTitle: 'Письмо не выбрано',
    messageNotSelectedText: 'Выберите письмо из списка, чтобы открыть его содержимое.',
    unknownSender: 'Неизвестный отправитель',
    unknown: 'Неизвестно',
    noSubject: '(Без темы)',
    inbox: 'Входящие',
    sent: 'Отправленные',
    junk: 'Спам',
    trash: 'Корзина',
    drafts: 'Черновики',
    loadingFolders: 'Загрузка папок...',
    foldersLoadFailed: 'Не удалось загрузить папки',
    loadingMessages: 'Загрузка писем...',
    messagesLoadFailed: 'Не удалось загрузить письма',
    loadingMessageTitle: 'Загрузка письма...',
    loadingMessageText: 'Получаем тело письма с IMAP-сервера.',
    messageOpenFailedTitle: 'Не удалось открыть письмо',
    detailsInToast: 'Подробности показаны в уведомлении.',
    from: 'От',
    to: 'Кому',
    firstmailApplied: 'Настройки Firstmail применены.',
    notlettersSettings: 'Настройки Notletters',
    notlettersApplied: 'Настройки Notletters применены.',
    deleteMessage: 'Удалить',
    deleteMessageConfirm: 'Удалить письмо?',
    deletingMessage: 'Удаляем письмо...',
    messageDeleted: 'Письмо удалено.',
    messageDeleteFailed: 'Не удалось удалить письмо. Подробности показаны в уведомлении.',
    checkingConnection: 'Проверяем подключение...',
    connectionSuccess: 'Подключение успешно.',
    connectionFailed: 'Не удалось подключиться. Подробности показаны в уведомлении.',
    authFailed: 'Неверный логин или пароль.',
    savingAccount: 'Сохраняем аккаунт...',
    saveFailed: 'Не удалось сохранить аккаунт. Подробности показаны в уведомлении.',
    sendingMessage: 'Отправляем письмо...',
    messageSent: 'Письмо отправлено.',
    sendFailed: 'Не удалось отправить письмо. Подробности показаны в уведомлении.',
    deleteAccount: 'Удалить аккаунт',
    deleteConfirmShort: 'Удалить?',
    editAccountTitle: 'Редактировать аккаунт',
    deleteAccountConfirm: 'Удалить аккаунт {email}?',
    appStartFailed: 'Не удалось запустить приложение',
    choosePasswordPart: 'Какую часть использовать как пароль?',
    passwordPart1: 'Часть 1',
    passwordPart2: 'Часть 2',
    autoDetectPassword: 'Авто',
    autoDetectingPassword: 'Определяем пароль...',
    autoDetectPasswordSuccess: 'Пароль найден: {part}.',
    autoDetectPasswordFailed: 'Не удалось определить пароль автоматически.',
    autoDetectNetworkFailed: 'IMAP-сервер недоступен. Проверьте хост, порт, SSL и сеть.'
  },
  en: {
    refresh: 'Refresh',
    close: 'Close',
    accounts: 'Accounts',
    folders: 'Folders',
    addAccount: 'Add account',
    editAccount: 'Edit account',
    compose: 'Compose',
    accountSearch: 'Search accounts',
    mailSearch: 'Search mail',
    quickInput: 'Quick input',
    firstmailSettings: 'Firstmail settings',
    passwordPlaceholder: 'Password or app password',
    imapServer: 'IMAP server',
    port: 'Port',
    smtpServer: 'SMTP server',
    smtpPort: 'SMTP port',
    jmapSessionUrl: 'JMAP session URL',
    jmapAccountId: 'JMAP account ID',
    jmapIdentityId: 'JMAP identity ID',
    optionalPlaceholder: 'Optional',
    allowSelfSigned: 'Allow self-signed certificate',
    test: 'Test',
    save: 'Save',
    send: 'Send',
    subject: 'Subject',
    messageBody: 'Message',
    error: 'Error',
    notification: 'Notification',
    accountsEmpty: 'No accounts added',
    nothingFound: 'Nothing found',
    selectAccount: 'Select an account',
    foldersNotLoaded: 'Folders are not loaded',
    messagesTitle: 'Messages',
    selectFolder: 'Select a folder to load messages',
    noMessages: 'No messages',
    messageNotSelectedTitle: 'No message selected',
    messageNotSelectedText: 'Select a message from the list to open it.',
    unknownSender: 'Unknown sender',
    unknown: 'Unknown',
    noSubject: '(No subject)',
    inbox: 'Inbox',
    sent: 'Sent',
    junk: 'Spam',
    trash: 'Trash',
    drafts: 'Drafts',
    loadingFolders: 'Loading folders...',
    foldersLoadFailed: 'Could not load folders',
    loadingMessages: 'Loading messages...',
    messagesLoadFailed: 'Could not load messages',
    loadingMessageTitle: 'Loading message...',
    loadingMessageText: 'Fetching the message body from the IMAP server.',
    messageOpenFailedTitle: 'Could not open message',
    detailsInToast: 'Details are shown in the notification.',
    from: 'From',
    to: 'To',
    firstmailApplied: 'Firstmail settings applied.',
    notlettersSettings: 'Notletters settings',
    notlettersApplied: 'Notletters settings applied.',
    deleteMessage: 'Delete',
    deleteMessageConfirm: 'Delete message?',
    deletingMessage: 'Deleting message...',
    messageDeleted: 'Message deleted.',
    messageDeleteFailed: 'Could not delete message. Details are shown in the notification.',
    checkingConnection: 'Checking connection...',
    connectionSuccess: 'Connection successful.',
    connectionFailed: 'Could not connect. Details are shown in the notification.',
    authFailed: 'Invalid email or password.',
    savingAccount: 'Saving account...',
    saveFailed: 'Could not save account. Details are shown in the notification.',
    sendingMessage: 'Sending message...',
    messageSent: 'Message sent.',
    sendFailed: 'Could not send message. Details are shown in the notification.',
    deleteAccount: 'Delete account',
    deleteConfirmShort: 'Delete?',
    editAccountTitle: 'Edit account',
    deleteAccountConfirm: 'Delete account {email}?',
    appStartFailed: 'Could not start the application',
    choosePasswordPart: 'Which part should be used as the password?',
    passwordPart1: 'Part 1',
    passwordPart2: 'Part 2',
    autoDetectPassword: 'Auto',
    autoDetectingPassword: 'Detecting password...',
    autoDetectPasswordSuccess: 'Password found: {part}.',
    autoDetectPasswordFailed: 'Could not detect the password automatically.',
    autoDetectNetworkFailed: 'The IMAP server is unavailable. Check host, port, SSL, and network.'
  }
};

const $ = (selector) => document.querySelector(selector);

const elements = {
  accountCount: $('#accountCount'),
  refreshButton: $('#refreshButton'),
  accountSearchInput: $('#accountSearchInput'),
  accountList: $('#accountList'),
  folderList: $('#folderList'),
  addAccountButton: $('#addAccountButton'),
  searchInput: $('#searchInput'),
  composeButton: $('#composeButton'),
  languageSelect: $('#languageSelect'),
  currentFolderName: $('#currentFolderName'),
  messageCount: $('#messageCount'),
  messageList: $('#messageList'),
  readerHeader: $('#readerHeader'),
  messageFrame: $('#messageFrame'),
  toastContainer: $('#toastContainer'),
  accountModal: $('#accountModal'),
  accountForm: $('#accountForm'),
  closeModalButton: $('#closeModalButton'),
  accountModalTitle: $('#accountModal .modal-header h2'),
  quickInput: $('#quickInput'),
  quickPasswordChoice: $('#quickPasswordChoice'),
  autoDetectPasswordButton: $('#autoDetectPasswordButton'),
  firstmailButton: $('#firstmailButton'),
  notlettersButton: $('#notlettersButton'),
  emailInput: $('#emailInput'),
  passwordInput: $('#passwordInput'),
  hostInput: $('#hostInput'),
  portInput: $('#portInput'),
  secureInput: $('#secureInput'),
  allowSelfSignedInput: $('#allowSelfSignedInput'),
  smtpHostInput: $('#smtpHostInput'),
  smtpPortInput: $('#smtpPortInput'),
  smtpSecureInput: $('#smtpSecureInput'),
  jmapUrlInput: $('#jmapUrlInput'),
  jmapAccountIdInput: $('#jmapAccountIdInput'),
  jmapIdentityIdInput: $('#jmapIdentityIdInput'),
  testAccountButton: $('#testAccountButton'),
  modalStatus: $('#modalStatus'),
  composeModal: $('#composeModal'),
  composeForm: $('#composeForm'),
  closeComposeButton: $('#closeComposeButton'),
  composeToInput: $('#composeToInput'),
  composeSubjectInput: $('#composeSubjectInput'),
  composeBodyInput: $('#composeBodyInput'),
  composeStatus: $('#composeStatus')
};

function setStatus(message, type = '') {
  elements.modalStatus.textContent = message;
  elements.modalStatus.className = `status-line ${type}`.trim();
}

function setComposeStatus(message, type = '') {
  elements.composeStatus.textContent = message;
  elements.composeStatus.className = `status-line ${type}`.trim();
}

function t(key, params = {}) {
  const template = translations[state.language]?.[key] || translations.ru[key] || key;
  return Object.entries(params).reduce((result, [name, value]) => {
    return result.replaceAll(`{${name}}`, value);
  }, template);
}

function getAccountCountLabel(count) {
  if (state.language === 'en') {
    return `${count} ${count === 1 ? 'account' : 'accounts'}`;
  }

  const lastTwo = count % 100;
  const last = count % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return `${count} аккаунтов`;
  if (last === 1) return `${count} аккаунт`;
  if (last >= 2 && last <= 4) return `${count} аккаунта`;
  return `${count} аккаунтов`;
}

function applyLanguage() {
  document.documentElement.lang = state.language;
  elements.languageSelect.value = state.language;

  document.querySelectorAll('[data-i18n]').forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  });
  document.querySelectorAll('[data-i18n-title]').forEach((node) => {
    node.title = t(node.dataset.i18nTitle);
  });

  renderAccounts();
  renderFolders();
  renderMessages();

  if (state.selectedFolderPath) {
    elements.currentFolderName.textContent = normalizeFolderName(
      state.folders.find((folder) => folder.path === state.selectedFolderPath) || { path: state.selectedFolderPath }
    );
  } else {
    elements.currentFolderName.textContent = t('messagesTitle');
  }

  if (state.selectedMessage) {
    renderReader(state.selectedMessage);
  } else {
    clearReader();
  }
}

function showToast(message, type = 'error') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`.trim();
  toast.innerHTML = `
    <div class="toast-content">
      <strong>${type === 'error' ? t('error') : t('notification')}</strong>
      <span>${escapeHtml(message)}</span>
    </div>
    <button class="toast-close" type="button" title="${escapeHtml(t('close'))}">×</button>
  `;

  const closeToast = () => {
    toast.classList.add('closing');
    window.setTimeout(() => toast.remove(), 180);
  };

  toast.querySelector('.toast-close').addEventListener('click', closeToast);
  elements.toastContainer.append(toast);
  window.setTimeout(closeToast, 10000);
}

function getFriendlyErrorMessage(error) {
  if (error?.code === 'AUTH_FAILED' || /Invalid email or password/i.test(error?.message || '')) {
    return t('authFailed');
  }

  return error?.message || t('error');
}

function formatDate(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat(state.language === 'en' ? 'en-US' : 'ru-RU', {
    dateStyle: 'short',
    timeStyle: 'short'
  }).format(new Date(value));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function normalizeFolderName(folder) {
  const specialNames = {
    '\\Inbox': t('inbox'),
    '\\Sent': t('sent'),
    '\\Junk': t('junk'),
    '\\Trash': t('trash'),
    '\\Drafts': t('drafts')
  };

  return specialNames[folder.specialUse] || folder.name || folder.path;
}

function guessImapSettings(email) {
  const domain = email.split('@')[1]?.toLowerCase().trim();
  if (!domain) return null;

  if (FIRSTMAIL_DOMAINS.has(domain)) {
    return FIRSTMAIL_SETTINGS;
  }

  if (NOTLETTERS_DOMAINS.has(domain)) {
    return NOTLETTERS_SETTINGS;
  }

  return IMAP_PRESETS[domain] || {
    host: `imap.${domain}`,
    port: 993,
    secure: true
  };
}

function guessSmtpSettings(email) {
  const domain = email.split('@')[1]?.toLowerCase().trim();
  if (!domain) return null;

  if (FIRSTMAIL_DOMAINS.has(domain)) {
    return FIRSTMAIL_SETTINGS;
  }

  if (NOTLETTERS_DOMAINS.has(domain)) {
    return NOTLETTERS_SETTINGS;
  }

  return SMTP_PRESETS[domain] || {
    smtpHost: `smtp.${domain}`,
    smtpPort: 465,
    smtpSecure: true
  };
}

function applyImapSettings(settings) {
  if (settings.host) elements.hostInput.value = settings.host;
  if (settings.port) elements.portInput.value = settings.port;
  if (settings.secure !== undefined) elements.secureInput.checked = settings.secure;
  if (settings.smtpHost) elements.smtpHostInput.value = settings.smtpHost;
  if (settings.smtpPort) elements.smtpPortInput.value = settings.smtpPort;
  if (settings.smtpSecure !== undefined) elements.smtpSecureInput.checked = settings.smtpSecure;
}

function setAccountProtocol(protocol) {
  state.accountProtocol = protocol === 'jmap' ? 'jmap' : 'imap';
  document.querySelectorAll('[data-protocol]').forEach((button) => {
    button.classList.toggle('active', button.dataset.protocol === state.accountProtocol);
  });
  document.querySelectorAll('.smtp-field').forEach((node) => {
    node.classList.toggle('hidden', state.accountProtocol === 'jmap');
  });
  document.querySelectorAll('.jmap-field').forEach((node) => {
    node.classList.toggle('hidden', state.accountProtocol !== 'jmap');
  });

  elements.hostInput.required = state.accountProtocol === 'imap';
  elements.smtpHostInput.required = state.accountProtocol === 'imap';
  elements.jmapUrlInput.required = state.accountProtocol === 'jmap';
}

function renderPasswordChoice(parts) {
  const shouldShowChoice = parts.length >= 3;
  elements.quickPasswordChoice.classList.toggle('hidden', !shouldShowChoice);

  elements.quickPasswordChoice.querySelectorAll('[data-password-part]').forEach((button) => {
    button.classList.toggle('active', button.dataset.passwordPart === state.quickPasswordPart);
  });
}

function getQuickPasswordParts() {
  const value = elements.quickInput.value.trim();
  const parts = value.split(':');

  if (parts.length < 3 || !parts[0].includes('@')) {
    return null;
  }

  return {
    email: parts[0].trim(),
    first: parts[1],
    second: parts.slice(2).join(':')
  };
}

function getPasswordFromQuickParts(parts) {
  return state.quickPasswordPart === 'first' ? parts.first : parts.second;
}

function isNetworkImapError(error) {
  const message = `${error?.code || ''} ${error?.message || ''}`;
  return /ETIMEDOUT|ECONNRESET|ENOTFOUND|ECONNREFUSED|EHOSTUNREACH|ENETUNREACH|TLS connection|certificate|CONNECT_TIMEOUT|GREETING_TIMEOUT|UPGRADE_TIMEOUT/i.test(message);
}

function parseQuickInput() {
  const value = elements.quickInput.value.trim();
  const parts = value.split(':');
  const dividerIndex = value.indexOf(':');

  renderPasswordChoice(parts);

  if (dividerIndex === -1) return;

  const email = parts[0].trim();
  const quickParts = getQuickPasswordParts();
  const password = quickParts ? getPasswordFromQuickParts(quickParts) : value.slice(dividerIndex + 1);

  if (email) {
    elements.emailInput.value = email;
    const imapSettings = guessImapSettings(email);
    const smtpSettings = guessSmtpSettings(email);
    if (imapSettings) applyImapSettings(imapSettings);
    if (smtpSettings) applyImapSettings(smtpSettings);
  }

  elements.passwordInput.value = password;
}

function getAccountInput() {
  return {
    protocol: state.accountProtocol,
    email: elements.emailInput.value.trim(),
    password: elements.passwordInput.value,
    host: elements.hostInput.value.trim(),
    port: Number(elements.portInput.value),
    secure: elements.secureInput.checked,
    allowSelfSigned: elements.allowSelfSignedInput.checked,
    smtpHost: elements.smtpHostInput.value.trim(),
    smtpPort: Number(elements.smtpPortInput.value),
    smtpSecure: elements.smtpSecureInput.checked,
    jmapUrl: elements.jmapUrlInput.value.trim(),
    jmapAccountId: elements.jmapAccountIdInput.value.trim(),
    jmapIdentityId: elements.jmapIdentityIdInput.value.trim()
  };
}

function openAccountModal(account = null) {
  elements.accountForm.reset();
  state.editingAccountId = account?.id || '';
  setAccountProtocol(account?.protocol || 'imap');
  elements.accountModalTitle.textContent = state.editingAccountId ? t('editAccount') : t('addAccount');
  elements.accountModalTitle.dataset.i18n = state.editingAccountId ? 'editAccount' : 'addAccount';
  elements.portInput.value = 993;
  elements.secureInput.checked = true;
  elements.allowSelfSignedInput.checked = true;
  elements.smtpPortInput.value = 465;
  elements.smtpSecureInput.checked = true;
  state.quickPasswordPart = 'first';
  renderPasswordChoice([]);
  setStatus('');

  if (account) {
    const smtpSettings = guessSmtpSettings(account.email) || {};
    elements.quickInput.value = '';
    elements.emailInput.value = account.email || '';
    elements.passwordInput.value = '';
    elements.passwordInput.placeholder = account.password ? '********' : t('passwordPlaceholder');
    elements.hostInput.value = account.host || '';
    elements.portInput.value = account.port || 993;
    elements.secureInput.checked = account.secure !== false;
    elements.allowSelfSignedInput.checked = account.allowSelfSigned === true;
    elements.smtpHostInput.value = account.smtpHost || smtpSettings.smtpHost || '';
    elements.smtpPortInput.value = account.smtpPort || smtpSettings.smtpPort || 465;
    elements.smtpSecureInput.checked = account.smtpSecure !== undefined ? account.smtpSecure !== false : smtpSettings.smtpSecure !== false;
    elements.jmapUrlInput.value = account.jmapUrl || '';
    elements.jmapAccountIdInput.value = account.jmapAccountId || '';
    elements.jmapIdentityIdInput.value = account.jmapIdentityId || '';
  } else {
    elements.passwordInput.placeholder = t('passwordPlaceholder');
  }

  elements.accountModal.classList.remove('hidden');
  (account ? elements.emailInput : elements.quickInput).focus();
}

function closeAccountModal() {
  elements.accountModal.classList.add('hidden');
}

function renderAccounts() {
  elements.accountCount.textContent = getAccountCountLabel(state.accounts.length);
  const query = elements.accountSearchInput.value.toLowerCase().trim();
  const visibleAccounts = query
    ? state.accounts.filter((account) => account.email.toLowerCase().includes(query))
    : state.accounts;

  if (state.accounts.length === 0) {
    elements.accountList.className = 'nav-list empty-state';
    elements.accountList.textContent = t('accountsEmpty');
    return;
  }

  if (visibleAccounts.length === 0) {
    elements.accountList.className = 'nav-list empty-state';
    elements.accountList.textContent = t('nothingFound');
    return;
  }

  elements.accountList.className = 'nav-list';

  elements.accountList.innerHTML = visibleAccounts.map((account) => `
    <div class="account-row ${account.id === state.selectedAccountId ? 'active' : ''}">
      <button class="account-switch" data-account-id="${account.id}" title="${escapeHtml(account.email)}">
        <span>${escapeHtml(account.email)}</span>
      </button>
      <button class="account-edit" data-edit-account-id="${account.id}" title="${escapeHtml(t('editAccount'))}">✎</button>
      <button class="account-remove ${state.pendingDeleteAccountId === account.id ? 'confirming' : ''}" data-remove-account-id="${account.id}" title="${escapeHtml(t('deleteAccount'))}">
        ${state.pendingDeleteAccountId === account.id ? escapeHtml(t('deleteConfirmShort')) : '×'}
      </button>
    </div>
  `).join('');
}

function renderFolders() {
  if (!state.selectedAccountId) {
    elements.folderList.className = 'nav-list empty-state';
    elements.folderList.textContent = t('selectAccount');
    return;
  }

  if (state.folders.length === 0) {
    elements.folderList.className = 'nav-list empty-state';
    elements.folderList.textContent = t('foldersNotLoaded');
    return;
  }

  elements.folderList.className = 'nav-list';
  elements.folderList.innerHTML = state.folders.map((folder) => `
    <button class="nav-item ${folder.path === state.selectedFolderPath ? 'active' : ''}" data-folder-path="${escapeHtml(folder.path)}">
      <span>${escapeHtml(normalizeFolderName(folder))}</span>
    </button>
  `).join('');
}

function getVisibleMessages() {
  const query = elements.searchInput.value.toLowerCase().trim();
  if (!query) return state.messages;

  return state.messages.filter((message) => {
    const subject = message.subject || t('noSubject');
    const from = message.from || t('unknownSender');
    return subject.toLowerCase().includes(query)
      || from.toLowerCase().includes(query)
      || formatDate(message.date).toLowerCase().includes(query);
  });
}

function renderMessages() {
  const visibleMessages = getVisibleMessages();
  elements.messageCount.textContent = visibleMessages.length;

  if (!state.selectedFolderPath) {
    elements.messageList.className = 'message-list empty-state';
    elements.messageList.textContent = t('selectFolder');
    return;
  }

  if (visibleMessages.length === 0) {
    elements.messageList.className = 'message-list empty-state';
    elements.messageList.textContent = t('noMessages');
    return;
  }

  elements.messageList.className = 'message-list';
  elements.messageList.innerHTML = visibleMessages.map((message) => `
    <button class="message-item ${message.uid === state.selectedMessageUid ? 'active' : ''}" data-message-uid="${escapeHtml(message.uid)}">
      <span class="message-subject">${escapeHtml(message.subject || t('noSubject'))}</span>
      <span class="message-meta">
        <span>${escapeHtml(message.from || t('unknownSender'))}</span>
        <time>${escapeHtml(formatDate(message.date))}</time>
      </span>
    </button>
  `).join('');
}

function clearReader() {
  state.selectedMessageUid = null;
  state.selectedMessage = null;
  elements.readerHeader.innerHTML = `
    <h2>${escapeHtml(t('messageNotSelectedTitle'))}</h2>
    <p>${escapeHtml(t('messageNotSelectedText'))}</p>
  `;
  elements.messageFrame.srcdoc = '';
}

function renderReader(message) {
  state.selectedMessage = message;
  state.pendingDeleteMessageUid = null;
  elements.readerHeader.innerHTML = `
    <div class="reader-header-row">
      <div class="reader-header-info">
        <h2>${escapeHtml(message.subject || t('noSubject'))}</h2>
        <p>${escapeHtml(t('from'))}: ${escapeHtml(message.from || t('unknown'))}</p>
        <p>${escapeHtml(t('to'))}: ${escapeHtml(message.to || t('unknown'))}</p>
        <p>${escapeHtml(formatDate(message.date))}</p>
      </div>
      <button class="reader-delete-button" id="deleteMessageButton" title="${escapeHtml(t('deleteMessage'))}">
        ${escapeHtml(t('deleteMessage'))}
      </button>
    </div>
  `;

  const body = message.html || `<pre>${escapeHtml(message.text || '')}</pre>`;
  elements.messageFrame.srcdoc = `
    <!doctype html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <base target="_blank" />
        <style>
          body { margin: 0; padding: 20px; color: #1c2430; font: 14px/1.55 Arial, sans-serif; }
          img { max-width: 100%; height: auto; }
          pre { white-space: pre-wrap; word-wrap: break-word; font: inherit; }
          table { max-width: 100%; }
        </style>
      </head>
      <body>${body}
        <script>
          (function() {
            function handleLink(event) {
              var link = event.target.closest ? event.target.closest('a') : null;
              if (!link) return;
              var href = link.href;
              if (!href) return;
              if (event.type === 'mousedown' && event.button !== 1) return;
              event.preventDefault();
              event.stopPropagation();
              parent.postMessage({ type: 'open-external', url: href }, '*');
            }
            document.addEventListener('click', handleLink);
            document.addEventListener('mousedown', handleLink);
            document.addEventListener('auxclick', handleLink);
          })();
        </script>
      </body>
    </html>
  `;
}

async function deleteMessage() {
  if (!state.selectedAccountId || !state.selectedFolderPath || state.selectedMessageUid == null) return;

  if (state.pendingDeleteMessageUid !== state.selectedMessageUid) {
    state.pendingDeleteMessageUid = state.selectedMessageUid;
    const button = document.getElementById('deleteMessageButton');
    if (button) button.textContent = t('deleteMessageConfirm');
    window.setTimeout(() => {
      if (state.pendingDeleteMessageUid === state.selectedMessageUid) {
        state.pendingDeleteMessageUid = null;
        const btn = document.getElementById('deleteMessageButton');
        if (btn) btn.textContent = t('deleteMessage');
      }
    }, 3000);
    return;
  }

  state.pendingDeleteMessageUid = null;
  const uidToDelete = state.selectedMessageUid;
  showToast(t('deletingMessage'), 'notification');
  try {
    await window.mailApi.deleteMessage({
      accountId: state.selectedAccountId,
      folderPath: state.selectedFolderPath,
      uid: uidToDelete
    });
    showToast(t('messageDeleted'), 'notification');
    clearReader();
    renderMessages();
    await loadMessages();
  } catch (error) {
    showToast(t('messageDeleteFailed'));
    showToast(getFriendlyErrorMessage(error));
  }
}

async function loadAccounts() {
  state.accounts = await window.mailApi.listAccounts();

  if (!state.selectedAccountId && state.accounts.length > 0) {
    state.selectedAccountId = state.accounts[0].id;
  }

  if (!state.accounts.some((account) => account.id === state.selectedAccountId)) {
    state.selectedAccountId = state.accounts[0]?.id || '';
  }

  renderAccounts();
}

async function selectAccount(accountId) {
  state.selectedAccountId = accountId;
  state.selectedFolderPath = '';
  state.folders = [];
  state.messages = [];
  clearReader();
  renderAccounts();
  renderFolders();
  renderMessages();

  if (accountId) {
    await loadFolders(accountId);
  }
}

async function loadFolders(accountId) {
  const keepCurrentFolders = state.folders.length > 0 && accountId === state.selectedAccountId;

  if (keepCurrentFolders) {
    elements.folderList.classList.add('is-loading');
  } else {
    elements.folderList.className = 'nav-list empty-state';
    elements.folderList.textContent = t('loadingFolders');
  }

  try {
    const folders = await window.mailApi.listFolders(accountId);
    if (accountId !== state.selectedAccountId) return;

    state.folders = folders;
    const selectedFolderStillExists = state.folders.some((folder) => folder.path === state.selectedFolderPath);

    if (!selectedFolderStillExists) {
      const inbox = state.folders.find((folder) => folder.specialUse === '\\Inbox')
        || state.folders.find((folder) => folder.path.toLowerCase() === 'inbox')
        || state.folders[0];
      state.selectedFolderPath = inbox?.path || '';
    }

    renderFolders();

    if (state.selectedFolderPath) {
      await loadMessages();
    }
  } catch (error) {
    if (keepCurrentFolders) {
      elements.folderList.classList.remove('is-loading');
    } else {
      elements.folderList.className = 'nav-list empty-state';
      elements.folderList.textContent = t('foldersLoadFailed');
    }
    showToast(getFriendlyErrorMessage(error));
  }
}

async function loadMessages() {
  if (!state.selectedAccountId || !state.selectedFolderPath) return;

  clearReader();
  elements.messageList.className = 'message-list empty-state';
  elements.messageList.textContent = t('loadingMessages');
  elements.currentFolderName.textContent = normalizeFolderName(
    state.folders.find((folder) => folder.path === state.selectedFolderPath) || { path: state.selectedFolderPath }
  );

  try {
    state.messages = await window.mailApi.listMessages({
      accountId: state.selectedAccountId,
      folderPath: state.selectedFolderPath,
      limit: 50
    });
    renderMessages();
  } catch (error) {
    elements.messageList.className = 'message-list empty-state';
    elements.messageList.textContent = t('messagesLoadFailed');
    showToast(getFriendlyErrorMessage(error));
  }
}

async function loadMessage(uid) {
  state.selectedMessageUid = uid;
  renderMessages();
  elements.readerHeader.innerHTML = `<h2>${escapeHtml(t('loadingMessageTitle'))}</h2><p>${escapeHtml(t('loadingMessageText'))}</p>`;
  elements.messageFrame.srcdoc = '';

  try {
    const message = await window.mailApi.getMessage({
      accountId: state.selectedAccountId,
      folderPath: state.selectedFolderPath,
      uid
    });
    renderReader(message);
  } catch (error) {
    elements.readerHeader.innerHTML = `<h2>${escapeHtml(t('messageOpenFailedTitle'))}</h2><p>${escapeHtml(t('detailsInToast'))}</p>`;
    showToast(getFriendlyErrorMessage(error));
  }
}

async function autoDetectPasswordPart() {
  const parts = getQuickPasswordParts();
  if (!parts) return;

  parseQuickInput();
  const originalPart = state.quickPasswordPart;
  const attempts = [
    originalPart,
    originalPart === 'first' ? 'second' : 'first'
  ];

  elements.autoDetectPasswordButton.disabled = true;
  setStatus(t('autoDetectingPassword'));

  try {
    for (const part of attempts) {
      state.quickPasswordPart = part;
      parseQuickInput();

      try {
        await window.mailApi.testAccount(getAccountInput());
        setStatus(t('autoDetectPasswordSuccess', { part: t(part === 'first' ? 'passwordPart1' : 'passwordPart2') }), 'success');
        return;
      } catch (error) {
        if (isNetworkImapError(error)) {
          state.quickPasswordPart = originalPart;
          parseQuickInput();
          setStatus(t('autoDetectNetworkFailed'), 'error');
          showToast(`${t('autoDetectNetworkFailed')} ${getFriendlyErrorMessage(error)}`);
          return;
        }
      }
    }

    state.quickPasswordPart = originalPart;
    parseQuickInput();
    setStatus(t('autoDetectPasswordFailed'), 'error');
    showToast(t('autoDetectPasswordFailed'));
  } finally {
    elements.autoDetectPasswordButton.disabled = false;
  }
}

elements.addAccountButton.addEventListener('click', () => openAccountModal());
elements.closeModalButton.addEventListener('click', closeAccountModal);

elements.accountModal.addEventListener('click', (event) => {
  if (event.target === elements.accountModal) closeAccountModal();
});

elements.accountForm.addEventListener('click', (event) => {
  const protocolButton = event.target.closest('[data-protocol]');
  if (!protocolButton) return;
  setAccountProtocol(protocolButton.dataset.protocol);
});

elements.quickInput.addEventListener('input', parseQuickInput);

elements.quickPasswordChoice.addEventListener('click', (event) => {
  const button = event.target.closest('[data-password-part]');
  if (!button) return;

  state.quickPasswordPart = button.dataset.passwordPart;
  parseQuickInput();
});

elements.autoDetectPasswordButton.addEventListener('click', autoDetectPasswordPart);

elements.emailInput.addEventListener('input', () => {
  const imapSettings = guessImapSettings(elements.emailInput.value);
  const smtpSettings = guessSmtpSettings(elements.emailInput.value);
  if (imapSettings) applyImapSettings(imapSettings);
  if (smtpSettings) applyImapSettings(smtpSettings);
});

elements.firstmailButton.addEventListener('click', () => {
  applyImapSettings(FIRSTMAIL_SETTINGS);
  setStatus(t('firstmailApplied'), 'success');
});

elements.notlettersButton.addEventListener('click', () => {
  applyImapSettings(NOTLETTERS_SETTINGS);
  setStatus(t('notlettersApplied'), 'success');
});

elements.readerHeader.addEventListener('click', async (event) => {
  if (!event.target.closest('#deleteMessageButton')) return;
  await deleteMessage();
});

window.addEventListener('message', async (event) => {
  if (event.data?.type !== 'open-external') return;
  if (!event.data.url) return;
  try {
    await window.mailApi.openExternal(event.data.url);
  } catch (error) {
    showToast(getFriendlyErrorMessage(error));
  }
});

elements.testAccountButton.addEventListener('click', async () => {
  setStatus(t('checkingConnection'));
  try {
    await window.mailApi.testAccount(getAccountInput());
    setStatus(t('connectionSuccess'), 'success');
  } catch (error) {
    setStatus(t('connectionFailed'), 'error');
    showToast(getFriendlyErrorMessage(error));
  }
});

elements.accountForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  setStatus(t('savingAccount'));

  try {
    const accountInput = getAccountInput();
    const account = state.editingAccountId
      ? await window.mailApi.updateAccount(state.editingAccountId, accountInput)
      : await window.mailApi.addAccount(accountInput);
    closeAccountModal();
    await loadAccounts();
    await selectAccount(account.id);
  } catch (error) {
    setStatus(t('saveFailed'), 'error');
    showToast(getFriendlyErrorMessage(error));
  }
});

elements.accountList.addEventListener('click', async (event) => {
  const editButton = event.target.closest('[data-edit-account-id]');
  if (editButton) {
    const account = state.accounts.find((item) => item.id === editButton.dataset.editAccountId);
    if (account) openAccountModal(account);
    return;
  }

  const removeButton = event.target.closest('[data-remove-account-id]');
  if (removeButton) {
    const account = state.accounts.find((item) => item.id === removeButton.dataset.removeAccountId);
    if (!account) return;

    if (state.pendingDeleteAccountId !== account.id) {
      state.pendingDeleteAccountId = account.id;
      renderAccounts();
      return;
    }

    const wasSelectedAccount = account.id === state.selectedAccountId;
    state.pendingDeleteAccountId = '';
    await window.mailApi.removeAccount(account.id);
    await loadAccounts();

    if (wasSelectedAccount) {
      state.selectedFolderPath = '';
      state.folders = [];
      state.messages = [];
      clearReader();

      if (!state.selectedAccountId) {
        renderFolders();
        renderMessages();
        return;
      }

      await selectAccount(state.selectedAccountId);
    }
    return;
  }

  const button = event.target.closest('[data-account-id]');
  if (!button) return;
  state.pendingDeleteAccountId = '';
  await selectAccount(button.dataset.accountId);
});

elements.folderList.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-folder-path]');
  if (!button) return;
  state.selectedFolderPath = button.dataset.folderPath;
  renderFolders();
  await loadMessages();
});

elements.messageList.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-message-uid]');
  if (!button) return;
  const rawUid = button.dataset.messageUid;
  await loadMessage(/^\d+$/.test(rawUid) ? Number(rawUid) : rawUid);
});

elements.composeButton.addEventListener('click', () => {
  if (!state.selectedAccountId) {
    showToast(t('selectAccount'));
    return;
  }

  elements.composeForm.reset();
  setComposeStatus('');
  elements.composeModal.classList.remove('hidden');
  elements.composeToInput.focus();
});

elements.closeComposeButton.addEventListener('click', () => {
  elements.composeModal.classList.add('hidden');
});

elements.composeModal.addEventListener('click', (event) => {
  if (event.target === elements.composeModal) elements.composeModal.classList.add('hidden');
});

elements.composeForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!state.selectedAccountId) {
    showToast(t('selectAccount'));
    return;
  }

  setComposeStatus(t('sendingMessage'));

  try {
    await window.mailApi.sendMessage({
      accountId: state.selectedAccountId,
      message: {
        to: elements.composeToInput.value.trim(),
        subject: elements.composeSubjectInput.value.trim(),
        text: elements.composeBodyInput.value
      }
    });
    setComposeStatus(t('messageSent'), 'success');
    window.setTimeout(() => {
      elements.composeModal.classList.add('hidden');
    }, 500);
  } catch (error) {
    setComposeStatus(t('sendFailed'), 'error');
    showToast(getFriendlyErrorMessage(error));
  }
});

elements.refreshButton.addEventListener('click', async () => {
  if (state.selectedFolderPath) {
    await loadMessages();
  } else if (state.selectedAccountId) {
    await loadFolders(state.selectedAccountId);
  }
});

elements.languageSelect.addEventListener('change', () => {
  state.language = elements.languageSelect.value;
  localStorage.setItem('mailClientLanguage', state.language);
  applyLanguage();
});

elements.searchInput.addEventListener('input', renderMessages);
elements.accountSearchInput.addEventListener('input', renderAccounts);

applyLanguage();

loadAccounts()
  .then(() => selectAccount(state.selectedAccountId))
  .catch((error) => {
    elements.messageList.className = 'message-list empty-state';
    elements.messageList.textContent = t('appStartFailed');
    showToast(getFriendlyErrorMessage(error));
  });
