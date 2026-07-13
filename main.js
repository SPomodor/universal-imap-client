const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs/promises');
const crypto = require('crypto');
const os = require('os');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const nodemailer = require('nodemailer');

let mainWindow;

const appIcon = path.join(__dirname, process.platform === 'win32' ? 'logo.ico' : 'logo.png');
const FIRSTMAIL_DOMAINS = new Set(['bekommenmail.com']);
const FIRSTMAIL_IMAP = {
  host: 'imap.firstmail.ltd',
  port: 993,
  secure: true
};
const FIRSTMAIL_SMTP = {
  smtpHost: 'smtp.firstmail.ltd',
  smtpPort: 465,
  smtpSecure: true
};
const NOTLETTERS_DOMAINS = new Set(['notletters.com', 'notletters.ltd', 'notletters.net']);
const NOTLETTERS_IMAP = {
  host: 'imap.notletters.com',
  port: 993,
  secure: true
};
const NOTLETTERS_SMTP = {
  smtpHost: 'smtp.notletters.com',
  smtpPort: 465,
  smtpSecure: true
};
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

app.commandLine.appendSwitch('disk-cache-dir', path.join(os.tmpdir(), 'universal-imap-client-cache'));
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache');

function normalizeAccountSettings(account) {
  const domain = account.email?.split('@')[1]?.toLowerCase().trim();

  if (FIRSTMAIL_DOMAINS.has(domain)) {
    return {
      ...account,
      ...FIRSTMAIL_IMAP,
      ...FIRSTMAIL_SMTP
    };
  }

  if (NOTLETTERS_DOMAINS.has(domain)) {
    return {
      ...account,
      ...NOTLETTERS_IMAP,
      ...NOTLETTERS_SMTP
    };
  }

  return account;
}

function guessSmtpSettings(email) {
  const domain = email?.split('@')[1]?.toLowerCase().trim();
  if (!domain) return null;

  if (FIRSTMAIL_DOMAINS.has(domain)) {
    return FIRSTMAIL_SMTP;
  }

  if (NOTLETTERS_DOMAINS.has(domain)) {
    return NOTLETTERS_SMTP;
  }

  return SMTP_PRESETS[domain] || {
    smtpHost: `smtp.${domain}`,
    smtpPort: 465,
    smtpSecure: true
  };
}

function createStoredAccount(accountInput, existingAccount = {}) {
  const protocol = accountInput.protocol === 'jmap' ? 'jmap' : 'imap';
  const email = (accountInput.email || '').trim();
  const domain = email.split('@')[1]?.toLowerCase().trim();
  const defaultSmtpHost = domain ? `smtp.${domain}` : '';

  const account = {
    ...existingAccount,
    id: existingAccount.id || crypto.randomUUID(),
    protocol,
    name: accountInput.name || existingAccount.name || email,
    email,
    password: accountInput.password || existingAccount.password,
    host: (accountInput.host || existingAccount.host || '').trim(),
    port: Number(accountInput.port || existingAccount.port || 993),
    secure: Boolean(accountInput.secure),
    allowSelfSigned: Boolean(accountInput.allowSelfSigned),
    smtpHost: (accountInput.smtpHost || existingAccount.smtpHost || defaultSmtpHost).trim(),
    smtpPort: Number(accountInput.smtpPort || existingAccount.smtpPort || 465),
    smtpSecure: accountInput.smtpSecure !== undefined ? Boolean(accountInput.smtpSecure) : existingAccount.smtpSecure !== false,
    jmapUrl: (accountInput.jmapUrl || existingAccount.jmapUrl || '').trim(),
    jmapAccountId: (accountInput.jmapAccountId || existingAccount.jmapAccountId || '').trim(),
    jmapIdentityId: (accountInput.jmapIdentityId || existingAccount.jmapIdentityId || '').trim()
  };

  if (!account.email || !account.password) {
    throw new Error('Email and password are required');
  }

  if (protocol === 'imap' && !account.host) {
    throw new Error('IMAP host is required');
  }

  if (protocol === 'imap' && !account.smtpHost) {
    throw new Error('SMTP host is required');
  }

  if (protocol === 'jmap' && !account.jmapUrl) {
    throw new Error('JMAP session URL is required');
  }

  return normalizeAccountSettings(account);
}

function getAccountsFile() {
  return path.join(app.getPath('userData'), 'accounts.json');
}

async function readAccounts() {
  try {
    const raw = await fs.readFile(getAccountsFile(), 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.accounts) ? parsed.accounts : [];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

async function writeAccounts(accounts) {
  await fs.mkdir(app.getPath('userData'), { recursive: true });
  await fs.writeFile(getAccountsFile(), JSON.stringify({ accounts }, null, 2), 'utf8');
}

function publicAccount(account) {
  const { password, ...safeAccount } = account;
  return safeAccount;
}

function createPublicError(message, code) {
  const error = new Error(message);
  error.code = code;
  return error;
}

function normalizeImapError(error) {
  if (error?.authenticationFailed || error?.responseText === 'Invalid login or password') {
    return createPublicError('Invalid email or password', 'AUTH_FAILED');
  }

  const code = error?.code || '';
  const message = error?.message || '';

  if (/ETIMEDOUT|ETIMEOUT|CONNECT_TIMEOUT|GREETING_TIMEOUT|UPGRADE_TIMEOUT/i.test(`${code} ${message}`)) {
    return createPublicError('IMAP server timed out. Check host, port, SSL, and network.', 'IMAP_TIMEOUT');
  }

  if (/ECONNRESET/i.test(`${code} ${message}`)) {
    return createPublicError('IMAP server closed the connection before login. Check host, port, SSL, and network.', 'IMAP_CONNECTION_RESET');
  }

  if (/ENOTFOUND|EAI_AGAIN/i.test(`${code} ${message}`)) {
    return createPublicError('IMAP server was not found. Check the IMAP host.', 'IMAP_HOST_NOT_FOUND');
  }

  if (/ECONNREFUSED|EHOSTUNREACH|ENETUNREACH/i.test(`${code} ${message}`)) {
    return createPublicError('Could not connect to the IMAP server. Check host, port, SSL, and network.', 'IMAP_UNREACHABLE');
  }

  if (/certificate|self signed|TLS/i.test(message)) {
    return createPublicError('TLS certificate error. Try enabling self-signed certificates for this account.', 'IMAP_TLS_ERROR');
  }

  if (message === 'Command failed' && error?.responseText) {
    return createPublicError(error.responseText, 'IMAP_COMMAND_FAILED');
  }

  return createPublicError(message || 'IMAP request failed', code || 'IMAP_ERROR');
}

function normalizeSmtpError(error) {
  if (/auth|login|credentials|password/i.test(error?.message || '')) {
    return createPublicError('Invalid SMTP email or password', 'SMTP_AUTH_FAILED');
  }

  if (/ECONNREFUSED/i.test(`${error?.code || ''} ${error?.message || ''}`)) {
    return createPublicError('Could not connect to the SMTP server. Check SMTP host, port, SSL, and network.', 'SMTP_UNREACHABLE');
  }

  return createPublicError(error?.message || 'SMTP request failed', error?.code || 'SMTP_ERROR');
}

function normalizeJmapError(error) {
  return createPublicError(error?.message || 'JMAP request failed', error?.code || 'JMAP_ERROR');
}

async function getAccountOrThrow(accountId) {
  const accounts = await readAccounts();
  const account = accounts.find((item) => item.id === accountId);
  if (!account) {
    throw new Error('Account not found');
  }
  return account;
}

async function withImapClient(account, operation) {
  const normalizedAccount = normalizeAccountSettings(account);
  const client = new ImapFlow({
    host: normalizedAccount.host,
    port: Number(normalizedAccount.port || 993),
    secure: Boolean(normalizedAccount.secure),
    connectionTimeout: 15000,
    greetingTimeout: 10000,
    socketTimeout: 120000,
    tls: {
      rejectUnauthorized: normalizedAccount.allowSelfSigned !== true
    },
    auth: {
      user: normalizedAccount.email,
      pass: normalizedAccount.password
    },
    logger: false
  });

  let imapErrorHandler;
  const imapError = new Promise((_, reject) => {
    imapErrorHandler = (error) => {
      reject(error);
    };
  });

  client.on('error', imapErrorHandler);

  const withImapErrors = (promise) => Promise.race([promise, imapError]);

  try {
    await withImapErrors(client.connect());
    return await withImapErrors(operation(client));
  } catch (error) {
    throw normalizeImapError(error);
  } finally {
    client.off('error', imapErrorHandler);
    await client.logout().catch(() => {});
  }
}

async function withJmapSession(account, operation) {
  const sessionUrl = account.jmapUrl;
  const authHeader = `Basic ${Buffer.from(`${account.email}:${account.password}`).toString('base64')}`;

  try {
    const sessionResponse = await fetch(sessionUrl, {
      headers: {
        Authorization: authHeader,
        Accept: 'application/json'
      }
    });

    if (!sessionResponse.ok) {
      throw new Error(`JMAP session failed: ${sessionResponse.status} ${sessionResponse.statusText}`);
    }

    const session = await sessionResponse.json();
    const mailCapability = 'urn:ietf:params:jmap:mail';
    const accountId = account.jmapAccountId
      || session.primaryAccounts?.[mailCapability]
      || Object.keys(session.accounts || {})[0];

    if (!accountId || !session.apiUrl) {
      throw new Error('JMAP session does not expose a mail account');
    }

    const call = async (methodCalls) => {
      const using = ['urn:ietf:params:jmap:core', mailCapability];
      if (session.capabilities?.['urn:ietf:params:jmap:submission']) {
        using.push('urn:ietf:params:jmap:submission');
      }

      const response = await fetch(session.apiUrl, {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          using,
          methodCalls
        })
      });

      if (!response.ok) {
        throw new Error(`JMAP API failed: ${response.status} ${response.statusText}`);
      }

      const payload = await response.json();
      const errorCall = payload.methodResponses?.find(([name]) => name === 'error');
      if (errorCall) {
        throw new Error(errorCall[1]?.description || errorCall[1]?.type || 'JMAP method failed');
      }
      return payload;
    };

    return await operation({ session, accountId, call, authHeader });
  } catch (error) {
    throw normalizeJmapError(error);
  }
}

function mapJmapMailbox(mailbox) {
  const specialUseByRole = {
    inbox: '\\Inbox',
    sent: '\\Sent',
    junk: '\\Junk',
    trash: '\\Trash',
    drafts: '\\Drafts'
  };

  return {
    path: mailbox.id,
    name: mailbox.name,
    delimiter: '/',
    specialUse: specialUseByRole[mailbox.role] || '',
    flags: []
  };
}

function formatAddressList(addresses = []) {
  return addresses
    .map((item) => item.name ? `${item.name} <${item.email}>` : item.email)
    .filter(Boolean)
    .join(', ');
}

async function listJmapFolders(account) {
  return withJmapSession(account, async ({ accountId, call }) => {
    const result = await call([
      ['Mailbox/get', { accountId, ids: null, properties: ['id', 'name', 'role', 'sortOrder'] }, 'mailboxes']
    ]);
    const mailboxes = result.methodResponses?.[0]?.[1]?.list || [];

    return mailboxes
      .map(mapJmapMailbox)
      .sort((a, b) => {
        const priority = ['\\Inbox', '\\Sent', '\\Junk', '\\Trash'];
        const left = priority.indexOf(a.specialUse);
        const right = priority.indexOf(b.specialUse);
        if (left !== -1 || right !== -1) return (left === -1 ? 99 : left) - (right === -1 ? 99 : right);
        return a.name.localeCompare(b.name);
      });
  });
}

async function listJmapMessages(account, folderPath, limit) {
  return withJmapSession(account, async ({ accountId, call }) => {
    const result = await call([
      ['Email/query', {
        accountId,
        filter: { inMailbox: folderPath },
        sort: [{ property: 'receivedAt', isAscending: false }],
        limit
      }, 'query'],
      ['Email/get', {
        accountId,
        '#ids': { resultOf: 'query', name: 'Email/query', path: '/ids' },
        properties: ['id', 'subject', 'from', 'receivedAt', 'keywords']
      }, 'emails']
    ]);

    const emails = result.methodResponses?.find(([name]) => name === 'Email/get')?.[1]?.list || [];
    return emails.map((message) => ({
      uid: message.id,
      subject: message.subject || '',
      from: formatAddressList(message.from),
      date: message.receivedAt || null,
      flags: Object.keys(message.keywords || {})
    }));
  });
}

async function getJmapMessage(account, folderPath, uid) {
  return withJmapSession(account, async ({ accountId, call }) => {
    const result = await call([
      ['Email/get', {
        accountId,
        ids: [String(uid)],
        properties: ['id', 'subject', 'from', 'to', 'receivedAt', 'htmlBody', 'textBody', 'bodyValues'],
        fetchHTMLBodyValues: true,
        fetchTextBodyValues: true,
        bodyProperties: ['partId', 'type']
      }, 'email']
    ]);

    const message = result.methodResponses?.[0]?.[1]?.list?.[0];
    if (!message) throw new Error('Message not found');

    const htmlPartId = message.htmlBody?.[0]?.partId;
    const textPartId = message.textBody?.[0]?.partId;

    return {
      uid: message.id,
      subject: message.subject || '',
      from: formatAddressList(message.from),
      to: formatAddressList(message.to),
      date: message.receivedAt || null,
      html: htmlPartId ? message.bodyValues?.[htmlPartId]?.value || '' : '',
      text: textPartId ? message.bodyValues?.[textPartId]?.value || '' : ''
    };
  });
}

async function sendSmtpMessage(account, messageInput) {
  const smtpDefaults = guessSmtpSettings(account.email) || {};
  const normalizedAccount = normalizeAccountSettings({
    ...smtpDefaults,
    ...account,
    smtpHost: account.smtpHost || smtpDefaults.smtpHost,
    smtpPort: account.smtpPort || smtpDefaults.smtpPort,
    smtpSecure: account.smtpSecure !== undefined ? account.smtpSecure : smtpDefaults.smtpSecure
  });

  if (!normalizedAccount.smtpHost) {
    throw createPublicError('SMTP host is required for sending mail', 'SMTP_HOST_REQUIRED');
  }

  const transporter = nodemailer.createTransport({
    host: normalizedAccount.smtpHost,
    port: Number(normalizedAccount.smtpPort || 465),
    secure: normalizedAccount.smtpSecure !== false,
    tls: {
      rejectUnauthorized: normalizedAccount.allowSelfSigned !== true
    },
    auth: {
      user: normalizedAccount.email,
      pass: normalizedAccount.password
    }
  });

  try {
    await transporter.sendMail({
      from: normalizedAccount.email,
      to: messageInput.to,
      subject: messageInput.subject || '',
      text: messageInput.text || '',
      html: messageInput.html || undefined
    });
    return { ok: true };
  } catch (error) {
    throw normalizeSmtpError(error);
  }
}

async function sendJmapMessage(account, messageInput) {
  return withJmapSession(account, async ({ session, accountId, call }) => {
    if (!session.capabilities?.['urn:ietf:params:jmap:submission']) {
      throw new Error('JMAP submission is not supported by this server');
    }

    const createId = `email-${crypto.randomUUID()}`;
    const submissionId = `submission-${crypto.randomUUID()}`;
    const recipients = messageInput.to
      .split(',')
      .map((email) => ({ email: email.trim() }))
      .filter((item) => item.email);

    const setupResult = await call([
      ['Identity/get', { accountId, ids: account.jmapIdentityId ? [account.jmapIdentityId] : null }, 'identity'],
      ['Mailbox/get', { accountId, ids: null, properties: ['id', 'role'] }, 'mailboxes']
    ]);
    const identityId = setupResult.methodResponses?.find(([name]) => name === 'Identity/get')?.[1]?.list?.[0]?.id;
    const draftMailboxId = setupResult.methodResponses
      ?.find(([name]) => name === 'Mailbox/get')?.[1]?.list
      ?.find((mailbox) => mailbox.role === 'drafts')?.id;

    if (!identityId) {
      throw new Error('JMAP identity was not found');
    }

    if (!draftMailboxId) {
      throw new Error('JMAP drafts mailbox was not found');
    }

    await call([
      ['Email/set', {
        accountId,
        create: {
          [createId]: {
            mailboxIds: {
              [draftMailboxId]: true
            },
            keywords: { '$draft': true },
            from: [{ email: account.email }],
            to: recipients,
            subject: messageInput.subject || '',
            bodyValues: {
              body: {
                value: messageInput.text || '',
                charset: 'utf-8'
              }
            },
            textBody: [{ partId: 'body', type: 'text/plain' }]
          }
        }
      }, 'createdEmail'],
      ['EmailSubmission/set', {
        accountId,
        create: {
          [submissionId]: {
            identityId,
            '#emailId': {
              resultOf: 'createdEmail',
              name: 'Email/set',
              path: `/created/${createId}/id`
            },
            envelope: {
              mailFrom: { email: account.email },
              rcptTo: recipients
            }
          }
        }
      }, 'submittedEmail']
    ]);

    return { ok: true };
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1320,
    height: 820,
    minWidth: 980,
    minHeight: 620,
    title: 'Universal IMAP Client',
    icon: appIcon,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile('index.html');
}

app.whenReady().then(() => {
  app.setAppUserModelId('com.local.universal-imap-client');
  Menu.setApplicationMenu(null);
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('accounts:list', async () => {
  const accounts = await readAccounts();
  return accounts.map(publicAccount);
});

ipcMain.on('app:get-language', (event) => {
  event.returnValue = app.getLocale().toLowerCase().startsWith('ru') ? 'ru' : 'en';
});

ipcMain.handle('accounts:add', async (_event, accountInput) => {
  const accounts = await readAccounts();
  const account = createStoredAccount(accountInput);
  accounts.push(account);
  await writeAccounts(accounts);
  return publicAccount(account);
});

ipcMain.handle('accounts:update', async (_event, { accountId, accountInput }) => {
  const accounts = await readAccounts();
  const index = accounts.findIndex((account) => account.id === accountId);
  if (index === -1) {
    throw new Error('Account not found');
  }

  const account = createStoredAccount(accountInput, accounts[index]);
  accounts[index] = account;
  await writeAccounts(accounts);
  return publicAccount(account);
});

ipcMain.handle('accounts:remove', async (_event, accountId) => {
  const accounts = await readAccounts();
  const filtered = accounts.filter((account) => account.id !== accountId);
  await writeAccounts(filtered);
  return filtered.map(publicAccount);
});

ipcMain.handle('imap:test', async (_event, accountInput) => {
  if (accountInput.protocol === 'jmap') {
    const account = createStoredAccount(accountInput);
    await withJmapSession(account, async () => true);
    return { ok: true };
  }

  await withImapClient(accountInput, async () => true);
  return { ok: true };
});

ipcMain.handle('imap:folders', async (_event, accountId) => {
  const account = await getAccountOrThrow(accountId);
  if (account.protocol === 'jmap') {
    return listJmapFolders(account);
  }

  return withImapClient(account, async (client) => {
    const mailboxes = await client.list();
    const folders = mailboxes.map((mailbox) => ({
      path: mailbox.path,
      name: mailbox.name,
      delimiter: mailbox.delimiter,
      specialUse: mailbox.specialUse || '',
      flags: mailbox.flags || []
    }));

    return folders.sort((a, b) => {
      const priority = ['\\Inbox', '\\Sent', '\\Junk', '\\Trash'];
      const left = priority.indexOf(a.specialUse);
      const right = priority.indexOf(b.specialUse);
      if (left !== -1 || right !== -1) return (left === -1 ? 99 : left) - (right === -1 ? 99 : right);
      return a.path.localeCompare(b.path);
    });
  });
});

ipcMain.handle('imap:messages', async (_event, { accountId, folderPath, limit = 50 }) => {
  const account = await getAccountOrThrow(accountId);
  if (account.protocol === 'jmap') {
    return listJmapMessages(account, folderPath, limit);
  }

  return withImapClient(account, async (client) => {
    const lock = await client.getMailboxLock(folderPath);

    try {
      const total = client.mailbox.exists || 0;
      if (total === 0) return [];

      const from = Math.max(1, total - limit + 1);
      const range = `${from}:*`;
      const messages = [];

      for await (const message of client.fetch(range, {
        uid: true,
        envelope: true,
        flags: true,
        internalDate: true
      })) {
        const fromAddress = message.envelope?.from?.[0];

        messages.push({
          uid: message.uid,
          subject: message.envelope?.subject || '',
          from: fromAddress
            ? `${fromAddress.name || ''} <${fromAddress.address || ''}>`.trim()
            : '',
          date: message.internalDate || message.envelope?.date || null,
          flags: Array.from(message.flags || [])
        });
      }

      return messages.reverse();
    } finally {
      lock.release();
    }
  });
});

ipcMain.handle('imap:message', async (_event, { accountId, folderPath, uid }) => {
  const account = await getAccountOrThrow(accountId);
  if (account.protocol === 'jmap') {
    return getJmapMessage(account, folderPath, uid);
  }

  return withImapClient(account, async (client) => {
    const lock = await client.getMailboxLock(folderPath);

    try {
      const message = await client.fetchOne(String(uid), {
        uid: true,
        source: true,
        envelope: true
      }, { uid: true });

      if (!message) {
        throw new Error('Message not found');
      }

      const parsed = await simpleParser(message.source);
      const from = parsed.from?.text || '';
      const to = parsed.to?.text || '';

      return {
        uid: message.uid,
        subject: parsed.subject || message.envelope?.subject || '',
        from,
        to,
        date: parsed.date || message.envelope?.date || null,
        html: parsed.html || '',
        text: parsed.text || ''
      };
    } finally {
      lock.release();
    }
  });
});

ipcMain.handle('mail:send', async (_event, { accountId, message }) => {
  const account = await getAccountOrThrow(accountId);
  if (!message?.to) {
    throw new Error('Recipient is required');
  }

  if (account.protocol === 'jmap') {
    return sendJmapMessage(account, message);
  }

  return sendSmtpMessage(account, message);
});

ipcMain.handle('imap:deleteMessage', async (_event, { accountId, folderPath, uid }) => {
  const account = await getAccountOrThrow(accountId);
  if (account.protocol === 'jmap') {
    return withJmapSession(account, async ({ accountId, call }) => {
      await call([
        ['Email/set', { accountId, destroy: [String(uid)] }, 'destroy']
      ]);
      return { ok: true };
    });
  }

  return withImapClient(account, async (client) => {
    const lock = await client.getMailboxLock(folderPath);
    try {
      await client.messageDelete(String(uid), { uid: true });
      await client.mailboxClose().catch(() => {});
      return { ok: true };
    } finally {
      lock.release();
    }
  });
});

ipcMain.handle('app:open-external', async (_event, url) => {
  if (!url || typeof url !== 'string') return { ok: false };
  const parsed = new URL(url);
  if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:') {
    await shell.openExternal(parsed.href);
    return { ok: true };
  }
  return { ok: false };
});
