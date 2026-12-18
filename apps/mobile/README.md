# UTSAVLY Mobile (`apps/mobile`)

React Native + Expo + Expo Router + TypeScript mobile application shell for Android and iOS.

## Structure

```text
apps/mobile/
├── app/
│   ├── (auth)/        # Authentication route group
│   ├── (tabs)/        # Primary tab navigation group
│   ├── customer/      # Customer flows
│   ├── vendor/        # Vendor flows
│   ├── organiser/     # Organiser flows
│   ├── _layout.tsx    # Root Expo Router layout
│   └── index.tsx      # Initial entry screen
├── components/
├── hooks/
├── services/
├── constants/
├── assets/
├── types/
├── app.json
├── package.json
└── tsconfig.json
```

## Setup & Run

From the repository root:

```bash
npm run dev:mobile
```

Or directly inside `apps/mobile`:

```bash
cd apps/mobile
npx expo start
```
