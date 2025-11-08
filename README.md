# VOID

A minimal, elegant journal app built with React Native and Expo. Write your thoughts into the void with a clean black & white aesthetic.

![homepage](media.png)

## Features

- **Minimal Design** - Pure black and white monochrome interface
- **Quick Entry** - Draggable FAB button for instant journal creation
- **Contribution Calendar** - GitHub-style activity tracker to visualize your writing streak
- **Local Storage** - All entries stored privately on your device with AsyncStorage
- **iOS-Native Animations** - Smooth spring animations and liquid glass blur effects
- **No Distractions** - Clean interface with no unnecessary UI elements

## Tech Stack

- **React Native** - Cross-platform mobile framework
- **Expo SDK 54** - Development platform and tooling
- **React Navigation** - Native stack navigation
- **AsyncStorage** - Local data persistence
- **Expo Blur** - iOS-style backdrop blur effects

## Installation

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the development server

   ```bash
   npm start
   ```

3. Run on your device
   - Scan the QR code with **Expo Go** (Android) or **Camera app** (iOS)
   - Press `i` for iOS simulator
   - Press `a` for Android emulator

## Project Structure

```
src/
├── screens/
│   ├── JournalListScreen.js    # Main screen with entry list & calendar
│   ├── JournalEntryScreen.js   # Create/edit entry screen
│   └── CardsScreen.js           # (Placeholder for future features)
├── storage.js                   # AsyncStorage CRUD operations
└── theme.js                     # Black & white color scheme
```

## Design Philosophy

VOID embraces minimalism and focus. The monochrome palette removes color distractions, while the contribution calendar gamifies consistency. The draggable FAB and center-screen modal make capturing thoughts effortless.

## Future Plans

- Export entries as plain text
- Search and filter functionality
- Tags and categories
- Optional cloud sync

---

**Built with ◼️ and ◻️**
