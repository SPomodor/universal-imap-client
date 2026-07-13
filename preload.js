const { contextBridge, ipcRenderer } = require('electron');

const systemLanguage = ipcRenderer.sendSync('app:get-language');

contextBridge.exposeInMainWorld('mailApi', {
  systemLanguage,
  listAccounts: () => ipcRenderer.invoke('accounts:list'),
  addAccount: (account) => ipcRenderer.invoke('accounts:add', account),
  updateAccount: (accountId, account) => ipcRenderer.invoke('accounts:update', { accountId, accountInput: account }),
  removeAccount: (accountId) => ipcRenderer.invoke('accounts:remove', accountId),
  testAccount: (account) => ipcRenderer.invoke('imap:test', account),
  listFolders: (accountId) => ipcRenderer.invoke('imap:folders', accountId),
  listMessages: (payload) => ipcRenderer.invoke('imap:messages', payload),
  getMessage: (payload) => ipcRenderer.invoke('imap:message', payload),
  deleteMessage: (payload) => ipcRenderer.invoke('imap:deleteMessage', payload),
  sendMessage: (payload) => ipcRenderer.invoke('mail:send', payload),
  openExternal: (url) => ipcRenderer.invoke('app:open-external', url)
});
