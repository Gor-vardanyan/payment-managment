# Payment Tracking Manager

A Next.js app that tracks simulated payments using OpenLibrary book data. Since OpenLibrary doesn't provide prices, each book gets a random two-digit purchase amount, allowing users to pretend to "buy" books and manage a virtual balance.

---

## Features
- Server-side rendered search results from **OpenLibrary API**
- **Random price generation** for each book (1–99 $)
- Simulated payments that deduct from an initial balance
- **Payment history** with title, date, and amount
- **Persistent state** with localStorage using Zustand
- **Authentication** with file-based user management

---

## Tech Stack

- **Frontend**: Next.js 15.5, React 19.1, TypeScript
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand with persist middleware
- **Validation**: Zod for type-safe API responses
- **UI Components**: Lucide React for icons, React Hot Toast for notifications
- **Data Fetching**: Server Components with OpenLibrary API
- **Testing**: Jest and React Testing Library

---

## Getting Started

### Prerequisites

- Node.js 18.17 or later
- npm or yarn

### Installation

1. Clone the repository:

```bash
git clone https://github.com/Gor-vardanyan/payment-managment.git
cd payment-managment
```

2. Install the dependencies:

```bash
npm install
# or
yarn install
```

3. Start the development server:

```bash
npm run dev
# or
yarn dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

---

## Project Structure

```
src/
├── app/               # Next.js App Router structure
│   ├── (auth)/        # Authentication routes (login/signup)
│   ├── (protected)/   # Routes that require authentication
│   ├── api/           # API routes
│   └── globals.css    # Global styles
├── components/        # React components
├── lib/               # Utilities and API clients
├── store/             # Zustand state management
└── types/             # TypeScript type definitions
```

---

## Authentication

The app uses a file-based authentication system for demonstration purposes:

- User data is stored in `src/lib/data/users.json`
- Sessions are managed in `src/lib/data/sessions.json`

For a production application, you'd want to replace this with a proper authentication system.

---

## State Management

The application uses Zustand for state management with multiple domain-specific stores:

- **Session Store**: Manages user authentication state
- **Products Store**: Handles the book catalog and search functionality
- **Basket Store**: Manages the shopping cart
- **Payment Store**: Handles user balance and transaction history

---

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

---

## License

MIT

