const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');
const fs = require('fs/promises');
const crypto = require('crypto');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');

let mainWindow;

const appIcon = path.join(__dirname, process.platform === 'win32' ? 'logo.ico' : 'logo.png');
const FIRSTMAIL_DOMAINS = new Set(['bekommenmail.com']);
const FIRSTMAIL_IMAP = {
  host: 'imap.firstmail.ltd',
  port: 993,
  secure: true
};

function normalizeAccountSettings(account) {
  const domain = account.email?.split('@')[1]?.toLowerCase().trim();

  if (FIRSTMAIL_DOMAINS.has(domain)) {
    return {
      ...account,
      ...FIRSTMAIL_IMAP
    };
  }

  return account;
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
  const account = {
    id: crypto.randomUUID(),
    name: accountInput.name || accountInput.email,
    email: accountInput.email,
    password: accountInput.password,
    host: accountInput.host,
    port: Number(accountInput.port || 993),
    secure: Boolean(accountInput.secure),
    allowSelfSigned: Boolean(accountInput.allowSelfSigned)
  };

  if (!account.email || !account.password || !account.host) {
    throw new Error('Email, password and IMAP host are required');
  }

  accounts.push(account);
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
  await withImapClient(accountInput, async () => true);
  return { ok: true };
});

ipcMain.handle('imap:folders', async (_event, accountId) => {
  const account = await getAccountOrThrow(accountId);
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
