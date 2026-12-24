import { useState, type FormEvent } from 'react';
import { KeyRound, Save, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToastCtx } from '@/context/ToastContext';
import { Button, FormField, TextInput } from '@/components/ui';

export default function Profile() {
  const { profile, user, updateProfile, changePassword } = useAuth();
  const { success, error: toastError } = useToastCtx();

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [email, setEmail] = useState(profile?.email ?? user?.email ?? '');
  const [savingInfo, setSavingInfo] = useState(false);
  const [infoError, setInfoError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});

  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      })
    : '';

  async function handleInfoSubmit(e: FormEvent) {
    e.preventDefault();
    setInfoError('');
    if (!fullName.trim()) {
      setInfoError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setInfoError('Please enter a valid email address.');
      return;
    }
    setSavingInfo(true);
    const err = await updateProfile(fullName.trim(), email.trim());
    setSavingInfo(false);
    if (err) {
      setInfoError(err);
    } else {
      success('Profile updated.');
    }
  }

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!currentPassword) errs.current = 'Please enter your current password.';
    if (newPassword.length < 6) errs.next = 'New password must be at least 6 characters.';
    if (newPassword !== confirmPassword) errs.confirm = 'Passwords do not match.';
    setPasswordErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSavingPassword(true);
    const err = await changePassword(currentPassword, newPassword);
    setSavingPassword(false);
    if (err) {
      toastError(err);
    } else {
      success('Password changed.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  }

  const initials = (fullName || user?.email || '?')
    .split(/[\s@.]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your account information and password.
        </p>
      </div>

      {/* Identity card */}
      <div className="flex items-center gap-5 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">
          {initials || '?'}
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-slate-900">
            {fullName || 'Your profile'}
          </p>
          <p className="truncate text-sm text-slate-500">{user?.email}</p>
          {memberSince && (
            <p className="mt-1 text-xs text-slate-400">Member since {memberSince}</p>
          )}
        </div>
      </div>

      {/* Account info */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center gap-2.5 border-b border-slate-200 px-6 py-4">
          <UserIcon className="h-5 w-5 text-slate-500" />
          <h2 className="text-base font-semibold text-slate-900">Account information</h2>
        </div>
        <form onSubmit={handleInfoSubmit} className="space-y-5 px-6 py-6" noValidate>
          {infoError && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {infoError}
            </div>
          )}
          <FormField label="Full name" required>
            <TextInput
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
            />
          </FormField>
          <FormField label="Email" required>
            <TextInput
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </FormField>
          <div className="flex justify-end">
            <Button type="submit" loading={savingInfo}>
              <Save className="h-4 w-4" />
              {savingInfo ? 'Saving...' : 'Save changes'}
            </Button>
          </div>
        </form>
      </section>

      {/* Password */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center gap-2.5 border-b border-slate-200 px-6 py-4">
          <KeyRound className="h-5 w-5 text-slate-500" />
          <h2 className="text-base font-semibold text-slate-900">Change password</h2>
        </div>
        <form onSubmit={handlePasswordSubmit} className="space-y-5 px-6 py-6" noValidate>
          <FormField label="Current password" required error={passwordErrors.current}>
            <TextInput
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              error={passwordErrors.current}
            />
          </FormField>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FormField label="New password" required error={passwordErrors.next}>
              <TextInput
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                error={passwordErrors.next}
              />
            </FormField>
            <FormField label="Confirm new password" required error={passwordErrors.confirm}>
              <TextInput
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                error={passwordErrors.confirm}
              />
            </FormField>
          </div>
          <div className="flex justify-end">
            <Button type="submit" loading={savingPassword}>
              <KeyRound className="h-4 w-4" />
              {savingPassword ? 'Updating...' : 'Update password'}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
