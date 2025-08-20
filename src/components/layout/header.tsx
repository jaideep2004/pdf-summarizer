"use client";

import * as React from 'react';
import Link from 'next/link';
import { Logo } from '@/components/icons/logo';

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Logo className="h-6 w-6" />
            <span className="font-bold">PDFigest</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
