import React from 'react';
import { BookOpenCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AuthShell({ children, eyebrow, title, description }) {
  return (
    <main className="min-h-screen bg-[#f4f7f5] dark:bg-[#091210] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-6">
        <Link to="/" className="inline-flex items-center gap-2.5 group">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#164e3f] to-[#10b981] text-white shadow-md shadow-emerald-950/20 group-hover:scale-105 transition">
            <BookOpenCheck size={22} className="stroke-[2.3]" />
          </div>
          <span className="text-2xl font-black tracking-tight text-[#164e3f] dark:text-emerald-400">
            Joineazy
          </span>
        </Link>
      </div>

      {/* Main Card (Matches Stravix Images 3 & 5 format) */}
      <div className="sm:mx-auto sm:w-full sm:max-w-[480px]">
        <div className="rounded-[28px] border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#12211d] px-6 py-9 sm:px-10 shadow-sm">
          <div className="text-center mb-7">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0f2922] dark:text-white">
              {title}
            </h1>
            {description && (
              <p className="mt-2 text-xs sm:text-sm text-[#52796f] dark:text-[#83a598] max-w-sm mx-auto leading-relaxed">
                {description}
              </p>
            )}
          </div>

          {children}
        </div>

        {/* Footer info */}
        <p className="mt-6 text-center text-xs text-[#52796f] dark:text-[#83a598]">
          Coursework coordination and automated Dropbox verification made clear.
        </p>
      </div>
    </main>
  );
}
