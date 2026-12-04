# ScaleChat Frontend

The frontend application for **ScaleChat**, a real-time messaging platform built with Next.js.

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** JavaScript (ES6+)
- **Styling:** Tailwind CSS
- **Authentication:** JWT with refresh token rotation
- **Forms & Validation:** React Hook Form, Zod
- **Real-time Communication:** Socket.IO Client
- **Icons:** Lucide React

## Features

- User registration and login
- Session restoration and authentication
- Conversation listing
- Real-time messaging
- Message history with cursor-based pagination
- Infinite scrolling for older messages
- Typing indicators
- Online/offline presence
- Message read receipts
- Responsive chat interface

## Project Structure

```text
src/
├── app/                  # Next.js routes and layouts
├── components/
│   ├── ui/               # Reusable UI components
│   └── shared/           # Shared application components
├── features/
│   ├── auth/             # Authentication
│   ├── users/            # User functionality
│   ├── conversations/    # Conversation management
│   ├── messages/         # Message management
│   ├── presence/         # User presence
│   ├── realtime/         # Socket.IO functionality
│   └── chat/             # Chat interface
├── lib/
│   ├── api/              # API client
│   ├── socket/           # Socket client
│   └── utils/            # Utility functions
└── config/               # Application configuration
```

## Getting Started

### Prerequisites

- Node.js 22+
- npm
- ScaleChat backend running locally

### Installation

Clone the repository:

```bash
git clone https://github.com/ayush-ojha-11/scalechat-frontend.git
```

Navigate to the project directory:

```bash
cd scalechat-frontend
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
```

Update these URLs according to your backend deployment.

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command         | Description                  |
| --------------- | ---------------------------- |
| `npm run dev`   | Start development server     |
| `npm run build` | Build production application |
| `npm run start` | Start production server      |
| `npm run lint`  | Run ESLint                   |

## Architecture

ScaleChat follows a **feature-based architecture**.

- Features contain their own components, hooks, services, validations, and state management.
- Shared UI components are maintained separately.
- API communication is centralized through a reusable API client.
- Socket.IO handles real-time communication.
- Custom hooks separate application logic from UI components.
- Reusable components maintain UI consistency.

## Backend

The frontend communicates with the separate ScaleChat backend repository:

[ScaleChat Backend](https://github.com/ayush-ojha-11/scalechat)

## Development Principles

- JavaScript instead of TypeScript.
- Modular and reusable components.
- Feature-based folder organization.
- Separation of UI, business logic, and API services.
- Consistent naming conventions.
- Scalable and maintainable code.

## License

Open source project. All rights reserved.
