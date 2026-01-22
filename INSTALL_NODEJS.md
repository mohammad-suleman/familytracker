# 📦 Install Node.js and npm

## The Issue
You're getting this error because Node.js (which includes npm) is not installed on your Windows system:
```
npm : The term 'npm' is not recognized...
```

## Quick Fix - Install Node.js

### Method 1: Download from Official Website (Recommended)

1. **Visit Node.js Website**:
   - Go to: https://nodejs.org/
   - You'll see two versions:
     - **LTS (Long Term Support)** - Recommended for most users
     - **Current** - Latest features

2. **Download the Installer**:
   - Click the **LTS version** (currently Node.js 20.x or 22.x)
   - This will download a file like `node-v20.x.x-x64.msi`

3. **Run the Installer**:
   - Double-click the downloaded `.msi` file
   - Click "Next" through the setup wizard
   - **IMPORTANT**: Make sure "Add to PATH" is checked ✅
   - Accept the license agreement
   - Click "Install"
   - Wait for installation to complete
   - Click "Finish"

4. **Restart PowerShell**:
   - Close your current PowerShell window
   - Open a new PowerShell window
   - This ensures the PATH is updated

5. **Verify Installation**:
   ```powershell
   node --version    # Should show: v20.x.x or v22.x.x
   npm --version     # Should show: 10.x.x or higher
   ```

### Method 2: Using Winget (Windows Package Manager)

If you have Windows 11 or Windows 10 with winget:

```powershell
winget install OpenJS.NodeJS.LTS
```

Then restart PowerShell and verify:
```powershell
node --version
npm --version
```

### Method 3: Using Chocolatey

If you have Chocolatey installed:

```powershell
choco install nodejs-lts
```

---

## After Node.js is Installed

Once you see version numbers from `node --version` and `npm --version`:

1. **Navigate to Project**:
   ```powershell
   cd C:\Users\moham\Music\familytracker
   ```

2. **Install Dependencies**:
   ```powershell
   npm install
   ```
   This will take 3-5 minutes and install ~1000 packages

3. **Verify Installation**:
   ```powershell
   npm list --depth=0
   ```
   Should show all packages from package.json

4. **Start the App**:
   ```powershell
   npm start
   ```

---

## Troubleshooting

### Issue: "node" command still not found after install
**Solution**: 
- Restart your computer (ensures PATH is updated system-wide)
- Or manually add to PATH:
  1. Search "Environment Variables" in Windows
  2. Edit System Environment Variables
  3. Add: `C:\Program Files\nodejs\` to PATH

### Issue: Permission errors during npm install
**Solution**:
```powershell
# Run PowerShell as Administrator, then:
npm install --global windows-build-tools
```

### Issue: npm install is very slow
**Solution**:
```powershell
# Use a faster registry
npm config set registry https://registry.npmjs.org/
```

---

## Alternative: Use Node Version Manager (nvm-windows)

For better version management:

1. **Download nvm-windows**:
   - https://github.com/coreybutler/nvm-windows/releases
   - Download `nvm-setup.exe`

2. **Install nvm**:
   - Run the installer
   - Open new PowerShell as Administrator

3. **Install Node.js**:
   ```powershell
   nvm install lts
   nvm use lts
   ```

4. **Verify**:
   ```powershell
   node --version
   npm --version
   ```

---

## What Gets Installed

Node.js includes:
- ✅ **node**: JavaScript runtime
- ✅ **npm**: Package manager
- ✅ **npx**: Package runner

You need all three for React Native development.

---

## Recommended Versions

For this project (React Native 0.74 with Expo 51):
- **Node.js**: v20.x or v22.x (LTS)
- **npm**: 10.x or higher

---

## Next Steps After Installation

1. ✅ Install Node.js (you're doing this now)
2. ⏭️ Run `npm install` in the project folder
3. ⏭️ Run `npm start` to start development
4. ⏭️ Install Expo Go app on your phone
5. ⏭️ Scan QR code to test the app

---

**Current Status**: Waiting for Node.js installation  
**Time Required**: ~5 minutes for download + install  
**Next Command**: `npm install` (after restarting PowerShell)
