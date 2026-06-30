import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <p className="text-6xl font-bold text-gray-200">404</p>
      <h1 className="text-xl font-semibold text-gray-700 mt-3">Page not found</h1>
      <p className="text-gray-400 text-sm mt-1">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-primary mt-5">Go home</Link>
    </div>
  );
}
