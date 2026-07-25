"use client";
import { UserButton } from '@clerk/nextjs';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { memo } from 'react';

export const Header = memo(() => {
  const path = usePathname();

  return (
    <div className='flex p-4 items-center justify-between bg-secondary shadow-sm'>
      <Link href="/" className="flex items-center gap-2">
        <Image src={'/logo.svg'} alt='logo' width={160} height={100} style={{ width: "auto", height: "auto" }} />
      </Link>
      <ul className='hidden md:flex gap-6'>
        <li>
          <Link href="/dashboard" prefetch={false} className={`hover:text-primary hover:font-bold transition-all cursor-pointer ${path === '/dashboard' ? 'text-primary font-bold' : ''}`}>
            Dashboard
          </Link>
        </li>
        <li>
          <Link href="/dashboard/questions" prefetch={false} className={`hover:text-primary hover:font-bold transition-all cursor-pointer ${path === '/dashboard/questions' ? 'text-primary font-bold' : ''}`}>
            Questions
          </Link>
        </li>
        <li>
          <Link href="/dashboard/upgrade" prefetch={false} className={`hover:text-primary hover:font-bold transition-all cursor-pointer ${path === '/dashboard/upgrade' ? 'text-primary font-bold' : ''}`}>
            Upgrade
          </Link>
        </li>
        <li>
          <Link href="/dashboard/how" prefetch={false} className={`hover:text-primary hover:font-bold transition-all cursor-pointer ${path === '/dashboard/how' ? 'text-primary font-bold' : ''}`}>
            How it works
          </Link>
        </li>
      </ul>
      <div className="flex items-center gap-2">
        <UserButton afterSignOutUrl="/" />
      </div>
    </div>
  );
});

Header.displayName = "Header";
