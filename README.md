# EMSI-Share

EMSI-Share is a platform for students to share educational resources including Google Drive links to course notes, practice problems, exams, and more.

## Features

- Share Google Drive links to educational resources
- Browse resources by category, subject, and campus
- User profiles with follow functionality
- Save resources for later reference
- Modern, responsive UI with a green color scheme

## Prerequisites

- Node.js (v18 or later recommended)
- npm or yarn
- Supabase account for backend services

## Getting Started

### Setting up the Database

1. Create a new Supabase project
2. Navigate to the SQL Editor in your Supabase dashboard
3. Copy the contents of `complete-setup.sql` from this repository
4. Paste and run the SQL script in the Supabase SQL Editor
5. This will set up all necessary tables, policies, and initial sample data

### Environment Setup

1. Clone this repository
2. Create a `.env.local` file in the project root with the following variables:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Replace `your_supabase_url` and `your_supabase_anon_key` with your own Supabase project details.

### Installing Dependencies

```bash
npm install
# or
yarn install
```

### Running the Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## App Structure

- `/app` - Next.js app router pages and components
- `/components` - Reusable UI components
- `/lib` - Utility functions and shared code
- `/public` - Static assets
- `/styles` - Global CSS styles

## Key Pages

- `/` - Landing page
- `/auth` - Authentication page
- `/dashboard` - Main dashboard
- `/dashboard/feed` - Resource feed
- `/dashboard/files` - User's shared resources
- `/dashboard/upload` - Upload new resources
- `/dashboard/users/[id]` - User profile pages

## Technologies Used

- [Next.js](https://nextjs.org/)
- [React](https://reactjs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Supabase](https://supabase.io/) - Backend as a Service
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Framer Motion](https://www.framer.com/motion/) - Animations

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Logging

The application uses a centralized logger utility to handle logging in a secure, environment-aware manner. This prevents sensitive information from being logged in production environments.

### Available Loggers

- `logger`: General application logger
- `authLogger`: Authentication-related logging
- `dbLogger`: Database operations logging
- `apiLogger`: API calls logging
- `fileLogger`: File operations logging

### Usage

```typescript
import { logger, authLogger } from '@/lib/logger';

// Regular application logging
logger.debug('Debug message'); // Only shows in development
logger.info('Info message');   // Only shows in development
logger.warn('Warning message'); // Shows in all environments but with limited details in production
logger.error('Error message'); // Shows in all environments but with limited details in production

// Auth-specific logging with automatic prefixing
authLogger.debug('User logged in', userId); // In dev: "[Auth] DEBUG: User logged in 123456"
```

### Creating Custom Loggers

```typescript
import { createLogger } from '@/lib/logger';

// Create a custom logger for a specific module
const paymentLogger = createLogger({ 
  prefix: 'Payments',
  forceLogging: false // Set to true to force logging in all environments
});

paymentLogger.debug('Payment processed');
```

The logger automatically respects the `NODE_ENV` environment variable to determine whether to show detailed logs.
