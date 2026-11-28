import React, { useState } from 'react';
import { LogOut, UserRound, ShieldCheck, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import ConfirmationDialog from '../components/ui/ConfirmationDialog.jsx';

export default function UserMenu() {
  const { user, signOut } = useAuth();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const initials = user?.full_name
    ?.split(' ')
    .map((name) => name[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleConfirmLogout = async () => {
    setSigningOut(true);
    try {
      signOut();
    } finally {
      setSigningOut(false);
      setShowLogoutDialog(false);
    }
  };

  const isAdmin = user?.role === 'ADMIN';

  return (
    <>
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* User Info Details (Stravix format: Name top, role pill bottom) */}
        <div className="hidden sm:block text-right">
          <p className="text-xs sm:text-sm font-bold text-[#0f2922] dark:text-white truncate max-w-[130px]">
            {user?.full_name || 'Academic User'}
          </p>
          <div className="flex items-center justify-end gap-1 text-[11px] font-semibold">
            {isAdmin ? (
              <span className="inline-flex items-center gap-1 text-[#164e3f] dark:text-emerald-400">
                <ShieldCheck size={12} />
                Professor
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[#10b981] dark:text-emerald-400">
                <GraduationCap size={12} />
                Student
              </span>
            )}
          </div>
        </div>

        {/* User Avatar */}
        <div
          className="flex h-9.5 w-9.5 sm:h-10 sm:w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#164e3f] to-[#10b981] text-xs sm:text-sm font-bold text-white shadow-sm ring-2 ring-emerald-500/20 select-none cursor-default"
          title={user?.full_name}
        >
          {initials || <UserRound size={18} />}
        </div>

        {/* Logout Button */}
        <button
          className="flex h-9 w-9 items-center justify-center rounded-xl text-[#52796f] hover:text-rose-600 hover:bg-rose-50 dark:text-[#83a598] dark:hover:text-rose-400 dark:hover:bg-rose-950/40 transition-all duration-200 active:scale-95"
          aria-label="Sign out"
          title="Sign out of Joineazy"
          onClick={() => setShowLogoutDialog(true)}
        >
          <LogOut size={17} />
        </button>
      </div>

      {/* Confirmation Dialog on Logout */}
      <ConfirmationDialog
        open={showLogoutDialog}
        title="Sign Out of Joineazy"
        description="Are you sure you want to sign out? You will need to re-enter your credentials to access your coursework workspace."
        confirmLabel="Sign Out"
        cancelLabel="Cancel"
        confirmVariant="danger"
        loading={signingOut}
        onConfirm={handleConfirmLogout}
        onClose={() => setShowLogoutDialog(false)}
      />
    </>
  );
}
