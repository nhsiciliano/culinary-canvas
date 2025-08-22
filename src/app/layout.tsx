"use client";

import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { useEffect, useState } from 'react'; // Import useEffect and useState
import { getAuth, onAuthStateChanged, User } from 'firebase/auth'; // Import firebase auth
import { Moon, Sun } from 'lucide-react'; // Import icons


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [userPhoneNumber, setUserPhoneNumber] = useState<string | null>(null); // State to store phone number
  const [isDarkMode, setIsDarkMode] = useState(false); // State to track dark mode

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (user: User | null) => {
      if (user && user.phoneNumber) {
        // Get the last 4 digits of the phone number
        const last4Digits = user.phoneNumber.slice(-4);
        setUserPhoneNumber(last4Digits);
      } else {
        setUserPhoneNumber(null); // Clear phone number if user logs out
      }
    });

    return () => unsubscribe(); // Cleanup the subscription
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,400..900;1,400..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`font-body antialiased ${isDarkMode ? 'dark' : ''}`} suppressHydrationWarning={true}>
        <header className="flex justify-end items-center p-4 space-x-4"> {/* Header for user identification and toggle */}
          {userPhoneNumber && (
            <div className="flex items-center space-x-2 bg-gray-100 p-2 rounded-full pr-4"> {/* Styled div as an avatar */}
              <span className="flex items-center justify-center h-8 w-8 rounded-full bg-gray-300 text-gray-700">📱</span> {/* Phone icon */}
              <div className="text-sm dark:text-gray-800">{userPhoneNumber}</div>
            </div>
          )}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-md bg-gray-200 dark:bg-gray-700"
            aria-label="Toggle dark mode"
          >
            {/* Placeholder for theme icon */}
            {isDarkMode ? <Sun className="h-5 w-5 text-gray-200" /> : <Moon className="h-5 w-5 text-gray-700" />}
          </button>
        </header>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
