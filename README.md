# Universal IMAP Client

Simple desktop IMAP mail client built with Electron.

## Features

- Multiple IMAP accounts
- Folder list and message list
- HTML message preview
- Mail search
- Account search
- Russian and English UI
- System language auto-detection
- Quick account input in `email:password` format
- Support for `email:part1:part2` with password part selection
- Automatic IMAP presets for popular providers
- Firstmail settings button
- Local account storage

## Install

```powershell
npm install
```

## Run Without Building

```powershell
npm start
```

## Build For Windows

Install the builder:

```powershell
npm install --save-dev electron-builder
```

Then add build scripts/config to `package.json` if they are not already there:

```json
{
  "scripts": {
    "start": "electron .",
    "dist": "electron-builder",
    "pack": "electron-builder --dir"
  },
  "build": {
    "appId": "com.local.universal-imap-client",
    "productName": "Universal IMAP Client",
    "directories": {
      "output": "dist"
    },
    "files": [
      "main.js",
      "preload.js",
      "renderer.js",
      "index.html",
      "styles.css",
      "logo.png",
      "logo.ico",
      "package.json"
    ],
    "win": {
      "icon": "logo.ico",
      "target": [
        "nsis",
        "portable"
      ]
    },
    "nsis": {
      "oneClick": false,
      "allowToChangeInstallationDirectory": true
    }
  }
}
```

Build:

```powershell
npm run dist
```

Output files will be created in:

```text
dist
```

For an unpacked app folder only:

```powershell
npm run pack
```

## Account Storage

Accounts are stored locally in Electron's user data folder:

```text
accounts.json
```

On Windows it is usually located in:

```text
C:\Users\<User>\AppData\Roaming\universal-imap-client\accounts.json
```

Passwords are currently stored in plain text. For production use, move passwords to a secure storage solution such as Windows Credential Manager via `keytar`.

## Git Notes

Do not commit `node_modules`.

Recommended `.gitignore` entries:

```gitignore
node_modules/
dist/
.env
*.log
```

Keep `package-lock.json` in the repository so dependency versions are reproducible.
