import Link from 'next/link';
import Logo from './Logo';

export default function Header() {
  return (
    <header className="bg-primary-600 text-white py-4">
      <div className="container mx-auto px-4 flex justify-between items-center">
        <Logo size="md" withText={true} />
        <div className="flex items-center">
          <nav className="mr-6">
            <ul className="flex space-x-6">
              <li>
                <Link href="/" className="hover:text-primary-200 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-primary-200 transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-primary-200 transition-colors">
                  About
                </Link>
              </li>
            </ul>
          </nav>
          <Link
            href="/auth"
            className="bg-white text-primary-600 hover:bg-primary-50 px-4 py-2 rounded-md font-medium transition-colors"
          >
            Login / Register
          </Link>
        </div>
      </div>
    </header>
  );
} 