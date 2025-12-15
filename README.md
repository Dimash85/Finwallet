# Finwallet (React Native / Expo)

A minimal personal finance wallet starter built with Expo, React Native, TypeScript and React Navigation.

## Features
- Track income and expenses in memory (no persistence yet)
- Simple balance calculation
- Add/remove transactions
- Stack navigation (Home + Add Transaction)

## Getting Started

### Prerequisites
- Node.js LTS installed
- Expo Go app on your device (for running on a physical device)

### Install
```powershell
npm install
```

### Run (Interactive Expo CLI)
```powershell
npm start
```
Then scan the QR code for iOS/Android or press `w` for web.

### Platform Commands
```powershell
npm run android
npm run ios
npm run web
```
(ios requires macOS; web works cross-platform.)

## Project Structure
```
src/
  App.tsx                # Root component with navigation
  context/TransactionsContext.tsx  # In-memory state
  screens/HomeScreen.tsx           # Balance + list
  screens/AddTransactionScreen.tsx # Form to add
```

## Next Ideas
- Persist transactions (AsyncStorage / SQLite)
- Categories & filtering
- Charts (Victory Native / Reanimated)
- Authentication & cloud sync

## License
Proprietary (adjust as needed).
