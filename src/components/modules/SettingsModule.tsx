import React, { useEffect, useState } from 'react';
import {
  Bell,
  Clock,
  Database,
  Download,
  ImagePlus,
  Info,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  Sunset,
  Upload,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { processAndStoreImage } from '../../services/idb';
import {
  exportFullBackup,
  FullBackupPayload,
  getLocalStorageByteSize,
  resetAllLocalData,
  restoreFullBackup,
  validateBackupPayload,
} from '../../services/storageAdapter';
import { ThemePreference } from '../../types';
import { toLocalDateString } from '../../utils/date';
import { ConfirmModal } from '../ConfirmModal';
import { IDBImage } from '../IDBImage';

export const SettingsModule: React.FC = () => {
  const { state, updateState, replaceState, activeTheme, setThemePreference, pushToast } = useApp();

  const [displayName, setDisplayName] = useState(state.profile.displayName);
  const [quote, setQuote] = useState(state.profile.personalQuote);
  const [currency, setCurrency] = useState(state.profile.currencySymbol);
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>(state.profile.weightUnit);
  const [storageSummary, setStorageSummary] = useState<string>('Calculating...');

  const [pendingRestore, setPendingRestore] = useState<FullBackupPayload | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  useEffect(() => {
    const lsBytes = getLocalStorageByteSize();
    const lsKb = (lsBytes / 1024).toFixed(1);
    if (navigator.storage?.estimate) {
      navigator.storage
        .estimate()
        .then((est) => {
          const usedMb = est.usage ? (est.usage / (1024 * 1024)).toFixed(2) : '0.00';
          setStorageSummary(`localStorage: ${lsKb} KB • Total browser origin storage (incl. IndexedDB images): ${usedMb} MB`);
        })
        .catch(() => {
          setStorageSummary(`localStorage: ${lsKb} KB`);
        });
    } else {
      setStorageSummary(`localStorage: ${lsKb} KB`);
    }
  }, [state]);

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        displayName: displayName.trim() || 'Dreamer',
        personalQuote: quote.trim() || 'Own your day. Shape your future.',
        currencySymbol: currency.trim() || '$',
        weightUnit,
      },
    }));
    pushToast('Profile saved', undefined, 'success');
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const rec = await processAndStoreImage(file);
      updateState((prev) => ({
        ...prev,
        profile: { ...prev.profile, avatarImageId: rec.id },
      }));
      pushToast('Profile picture updated', undefined, 'success');
    } catch (err) {
      pushToast('Avatar upload failed', err instanceof Error ? err.message : 'Error', 'warning');
    }
  };

  const handleExport = async () => {
    try {
      const payload = await exportFullBackup(state);
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `my-life-my-rules-backup-${toLocalDateString()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      pushToast('Backup exported', 'Saved JSON backup including Dream Book images.', 'success');
    } catch {
      pushToast('Export failed', 'Could not create backup file.', 'warning');
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      if (!validateBackupPayload(parsed)) {
        pushToast('Invalid backup file', 'Please select a valid MY LIFE, MY RULES JSON backup.', 'warning');
        return;
      }
      setPendingRestore(parsed);
    } catch {
      pushToast('Corrupted backup file', 'Could not parse JSON.', 'warning');
    }
  };

  const confirmRestore = async () => {
    if (!pendingRestore) return;
    try {
      const restored = await restoreFullBackup(pendingRestore);
      replaceState(restored);
      setDisplayName(restored.profile.displayName);
      setQuote(restored.profile.personalQuote);
      setCurrency(restored.profile.currencySymbol);
      setWeightUnit(restored.profile.weightUnit);
      setPendingRestore(null);
      pushToast('Backup restored', 'All records and images have been restored.', 'success');
    } catch {
      pushToast('Restore failed', undefined, 'warning');
    }
  };

  const confirmReset = async () => {
    const fresh = await resetAllLocalData();
    replaceState(fresh);
    setDisplayName(fresh.profile.displayName);
    setQuote(fresh.profile.personalQuote);
    setResetModalOpen(false);
    pushToast('Application data reset', 'Fresh workspace ready.', 'info');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Settings &amp; Personalization</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Customize your profile, theme mode, notifications, and local backups.
        </p>
      </div>

      {/* Profile */}
      <section className="glass-card rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-2 font-bold text-base">
          <User className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
          <span>Profile &amp; Preferences</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-xl font-bold border border-white/20 shrink-0">
            {state.profile.avatarImageId ? (
              <IDBImage imageId={state.profile.avatarImageId} alt={state.profile.displayName} className="w-full h-full object-cover" />
            ) : (
              state.profile.displayName.slice(0, 1).toUpperCase()
            )}
          </div>
          <label className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer">
            <ImagePlus className="w-4 h-4" /> Upload Profile Picture
            <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          </label>
        </div>

        <form onSubmit={saveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="input-field w-full text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Currency Symbol</label>
            <input
              type="text"
              maxLength={4}
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="input-field w-full text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">Personal Quote / Motto</label>
            <input
              type="text"
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              className="input-field w-full text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Weight Unit</label>
            <select
              value={weightUnit}
              onChange={(e) => setWeightUnit(e.target.value as 'kg' | 'lbs')}
              className="input-field w-full text-sm"
            >
              <option value="kg" className="bg-slate-900">Kilograms (kg)</option>
              <option value="lbs" className="bg-slate-900">Pounds (lbs)</option>
            </select>
          </div>
          <div className="flex items-end">
            <button type="submit" className="accent-btn px-6 py-2.5 rounded-xl text-xs font-bold cursor-pointer">
              Save Profile
            </button>
          </div>
        </form>
      </section>

      {/* Appearance */}
      <section className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-base">
            <Sun className="w-5 h-5 text-amber-300" />
            <span>Appearance &amp; Time-Based Themes</span>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-white/10 capitalize">
            Active: {activeTheme}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(
            [
              { id: 'auto', title: 'Automatic', desc: 'Follows local time smoothly', icon: Clock },
              { id: 'morning', title: 'Morning', desc: '6:00 AM – 11:59 AM', icon: Sun },
              { id: 'evening', title: 'Evening', desc: '12:00 PM – 6:59 PM', icon: Sunset },
              { id: 'night', title: 'Night', desc: '7:00 PM – 5:59 AM', icon: Moon },
            ] as { id: ThemePreference; title: string; desc: string; icon: React.ComponentType<{ className?: string }> }[]
          ).map((opt) => {
            const Icon = opt.icon;
            const selected = state.themePreference === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setThemePreference(opt.id)}
                className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                  selected
                    ? 'bg-indigo-500/25 border-indigo-400 text-white'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                <Icon className="w-5 h-5 mb-2" />
                <div className="font-bold text-sm">{opt.title}</div>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {opt.desc}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Notifications */}
      <section className="glass-card rounded-3xl p-6 space-y-3">
        <div className="flex items-center gap-2 font-bold text-base">
          <Bell className="w-5 h-5 text-indigo-300" />
          <span>Notifications &amp; Reminders</span>
        </div>
        <label className="flex items-center gap-3 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={state.profile.notificationsEnabled}
            onChange={async (e) => {
              const checked = e.target.checked;
              if (checked && typeof Notification !== 'undefined' && Notification.permission === 'default') {
                await Notification.requestPermission().catch(() => {});
              }
              updateState((prev) => ({
                ...prev,
                profile: { ...prev.profile, notificationsEnabled: checked },
              }));
            }}
          />
          <span>Enable in-browser Pomodoro &amp; reminder notifications</span>
        </label>
        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          Note: Browser notifications only trigger while the web app is open in your browser. Mobile/desktop background push when the browser is closed requires a future cloud push service.
        </p>
      </section>

      {/* Data Management & Local Mode Transparency */}
      <section className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2 font-bold text-base">
          <Database className="w-5 h-5 text-emerald-400" />
          <span>Data Management &amp; Backups</span>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 flex items-start gap-2.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
          <div>
            <strong className="text-emerald-200">Local Mode Active:</strong> Your data is stored privately in this browser&apos;s <code className="text-white">localStorage</code> and <code className="text-white">IndexedDB</code> (for Dream Book &amp; Goal images). It does not automatically sync across different devices unless you export/import a backup or configure optional cloud sync later.
          </div>
        </div>

        <div className="p-3 rounded-xl bg-white/5 text-xs flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
          <Info className="w-4 h-4 shrink-0" />
          <span>{storageSummary}</span>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExport}
            className="accent-btn px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export Full JSON Backup
          </button>

          <label className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold inline-flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" /> Import Backup JSON
            <input type="file" accept=".json,application/json" onChange={handleImportFile} className="hidden" />
          </label>

          <button
            onClick={() => setResetModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/35 text-rose-200 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Reset Application Data
          </button>
        </div>
      </section>

      <ConfirmModal
        open={Boolean(pendingRestore)}
        title="Restore Backup Data?"
        message={`Importing this backup from ${pendingRestore?.exportedAt.slice(0, 10)} will replace your current local records and Dream Book images.`}
        confirmLabel="Restore Backup"
        destructive={false}
        onConfirm={confirmRestore}
        onCancel={() => setPendingRestore(null)}
      />

      <ConfirmModal
        open={resetModalOpen}
        title="Reset All Application Data?"
        message="This will permanently erase all your local habits, logs, goals, journal entries, and Dream Book pages/images in this browser. Export a backup first if you want to keep your data."
        confirmLabel="Yes, Reset Everything"
        onConfirm={confirmReset}
        onCancel={() => setResetModalOpen(false)}
      />
    </div>
  );
};
