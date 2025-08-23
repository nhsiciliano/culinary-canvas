"use client";

import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { useEffect, useState } from 'react';
import { getAuth, onAuthStateChanged, User, signOut } from 'firebase/auth';
import { Moon, Sun } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function ClientLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [userPhoneNumber, setUserPhoneNumber] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (user: User | null) => {
      if (user && user.phoneNumber) {
        const last4Digits = user.phoneNumber.slice(-4);
        setUserPhoneNumber(last4Digits);
      } else {
        setUserPhoneNumber(null);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleSignOut = () => {
    const auth = getAuth();
    signOut(auth).catch((error) => {
      console.error("Error signing out: ", error);
    });
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  return (
    <main className="font-body antialiased">
      <header className="flex justify-end items-center p-4 space-x-4">
        {userPhoneNumber && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div className="flex items-center space-x-2 bg-gray-100 p-2 rounded-full pr-4 cursor-pointer">
                <span className="flex items-center justify-center h-8 w-8 rounded-full bg-gray-300 text-gray-700">📱</span>
                <div className="text-sm dark:text-gray-800">{userPhoneNumber}</div>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={handleSignOut}>
                Cerrar sesión
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-md bg-gray-200 dark:bg-gray-700"
          aria-label="Toggle dark mode"
        >
          {isDarkMode ? <Sun className="h-5 w-5 text-gray-200" /> : <Moon className="h-5 w-5 text-gray-700" />}
        </button>
      </header>
      {children}
      <Toaster />
    </main>
  );
}