import { Link } from 'react-router';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <div className="py-24 text-center">
      <p className="text-sm font-semibold text-purple-600 dark:text-purple-400">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-2 text-gray-500 dark:text-gray-400">The page you are looking for does not exist.</p>
      <Link to="/" className="btn-primary mt-6">
        Back to overview
      </Link>
    </div>
  );
}
