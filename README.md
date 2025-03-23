# EMSI-Share

A modern file sharing platform built for EMSI students and staff. Securely upload, store, and share files with ease.

## Features

- **User Authentication**: Secure login and registration system
- **File Management**: Upload, download, and organize your files
- **File Sharing**: Share files with other users
- **Dashboard**: Track your file usage and activity
- **Modern UI**: Clean and intuitive interface

## Getting Started

### Prerequisites

- Node.js 18+ (recommended: Node.js 20+)
- npm or yarn
- A Supabase account

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/your-username/emsi-share.git
   cd emsi-share
   ```

2. Install dependencies
   ```bash
   npm install
   # or
   yarn
   ```

3. Create a `.env.local` file in the root directory with your Supabase credentials
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. Run the development server
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Setting Up Supabase

1. Create a new project in [Supabase](https://supabase.com)

2. Set up the database schema:
   - Go to the SQL Editor in your Supabase dashboard
   - Create a new query
   - Copy and paste the contents of `supabase-schema.sql` from this repo
   - Run the query to set up all tables, functions, and policies

3. Set up Storage:
   - Go to Storage in your Supabase dashboard
   - Create a new bucket called `user_files`
   - Set the Privacy to "Not public"
   - In Storage > Policies, ensure the policies match those in the SQL script

4. Enable Authentication:
   - Go to Authentication > Settings
   - Enable Email auth provider
   - Set Site URL to your deployment URL or localhost for development

5. Copy your project URL and anon key from Project Settings > API and update your `.env.local` file

## Database Schema

### Tables

1. **profiles** - Extended user information
   - Linked to Supabase Auth users
   - Stores first name, last name, avatar URL

2. **files** - File metadata
   - Stores file name, size, type, path
   - Links to the owner (user)
   - Tracks public/private status

3. **shared_files** - File sharing relationships
   - Tracks which files are shared with which users
   - Records who shared the file

4. **file_access_logs** - Tracking file access
   - Logs views, downloads, and other file interactions
   - Captures user ID, timestamp, and IP address

### Row Level Security (RLS)

The database uses Row Level Security to ensure users can only access:
- Their own files
- Files shared with them
- Public files

This security is enforced at the database level for robust protection.

## Usage

### Authentication

- Use the Register page to create a new account
- Use the Login page to sign in to your account
- The dashboard is protected and only accessible to authenticated users

### File Management

- Upload files from the dashboard
- Download or share your files with other users
- Delete files you no longer need

### Sharing

- Share files by entering the email of another user
- Set files as public to make them accessible to all users
- Manage access to your shared files

## Technologies

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- Supabase (Authentication, Database, Storage)

## License

[MIT](LICENSE)

## Contact

Your Name - your.email@example.com
