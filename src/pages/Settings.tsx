import React, { useState } from 'react';
import {
  User,
  Globe,
  Volume2,
  Shield,
  Info,
  Trash2,
  Check,
} from 'lucide-react';
import { Language, UserProfile } from '../types';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';

interface SettingsProps {
  profile: UserProfile;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onResetAllData: () => void;
}

export const Settings: React.FC<SettingsProps> = ({
  profile,
  onUpdateProfile,
  onResetAllData,
}) => {
  const [nameInput, setNameInput] = useState(profile.displayName);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim() || 'Mitra Member';
    setNameInput(trimmed);
    onUpdateProfile({ displayName: trimmed });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleLanguageChange = (lang: Language) => {
    onUpdateProfile({ language: lang });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-mitra-text tracking-tight">
          Settings & Preferences
        </h1>
        <p className="text-sm text-mitra-muted mt-1">
          Personalise your local MannMitra demo experience.
        </p>
      </div>

      {/* Display Name */}
      <Card>
        <div className="flex items-center gap-2 mb-3">
          <User className="w-4 h-4 text-mitra-primary" />
          <h2 className="text-base font-semibold text-mitra-text">
            Display Name
          </h2>
        </div>
        <form onSubmit={handleSaveName} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            maxLength={32}
            placeholder="Mitra Member"
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-mitra-border bg-mitra-cream/60 text-sm text-mitra-text focus:outline-none focus:ring-2 focus:ring-mitra-primary/40"
            aria-label="Display name"
          />
          <Button type="submit" variant="primary" size="md">
            {savedNotice ? (
              <>
                <Check className="w-4 h-4" />
                <span>Saved</span>
              </>
            ) : (
              <span>Save Name</span>
            )}
          </Button>
        </form>
        <p className="text-xs text-mitra-muted mt-2">
          Used for your home greeting and demo messages in Circles.
        </p>
      </Card>

      {/* Language & Voice */}
      <Card className="space-y-4">
        <div>
          <div className="flex items-center gap-2 mb-2.5">
            <Globe className="w-4 h-4 text-mitra-primary" />
            <h2 className="text-base font-semibold text-mitra-text">
              Language Preference
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => handleLanguageChange('en')}
              className={`py-2.5 px-4 rounded-xl border text-sm font-medium transition-colors min-h-[44px] ${
                profile.language === 'en'
                  ? 'bg-mitra-lavender border-mitra-primary text-mitra-dark'
                  : 'bg-mitra-cream/60 border-mitra-border text-mitra-text hover:bg-mitra-cream'
              }`}
            >
              English (India)
            </button>
            <button
              onClick={() => handleLanguageChange('hi')}
              className={`py-2.5 px-4 rounded-xl border text-sm font-medium transition-colors min-h-[44px] ${
                profile.language === 'hi'
                  ? 'bg-mitra-lavender border-mitra-primary text-mitra-dark'
                  : 'bg-mitra-cream/60 border-mitra-border text-mitra-text hover:bg-mitra-cream'
              }`}
            >
              हिन्दी (Hindi)
            </button>
          </div>
          <p className="text-xs text-mitra-muted mt-2">
            Applies to Talk to Mitra replies, speech recognition, and spoken
            playback where supported by your browser.
          </p>
        </div>

        <div className="pt-4 border-t border-mitra-border flex items-center justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <Volume2 className="w-4 h-4 text-mitra-primary mt-0.5 shrink-0" />
            <div>
              <div className="text-sm font-semibold text-mitra-text">
                Spoken Replies
              </div>
              <div className="text-xs text-mitra-muted">
                Automatically read Mitra&apos;s replies aloud using browser
                speech synthesis.
              </div>
            </div>
          </div>
          <button
            role="switch"
            aria-checked={profile.spokenRepliesEnabled}
            onClick={() =>
              onUpdateProfile({
                spokenRepliesEnabled: !profile.spokenRepliesEnabled,
              })
            }
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              profile.spokenRepliesEnabled ? 'bg-[#38BDF8]' : 'bg-[#334155]'
            }`}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                profile.spokenRepliesEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </Card>

      {/* Privacy & Demo Disclosure */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-mitra-primary" />
          <h2 className="text-base font-semibold text-mitra-text">
            Privacy & Local Storage
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-mitra-muted leading-relaxed">
          All data—including your mood check-in, private conversations with
          Mitra, private reflections, Daily Steps, Mitra Coins, and Circle
          posts—is stored locally in your browser&apos;s{' '}
          <code className="text-xs bg-mitra-cream px-1.5 py-0.5 rounded">
            localStorage
          </code>
          . There is no cloud database or account server in this prototype.
          Private conversations and reflections are never shared to Circles.
        </p>

        <div className="pt-3 border-t border-mitra-border flex items-start gap-2">
          <Info className="w-4 h-4 text-mitra-primary shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-mitra-muted leading-relaxed">
            <strong className="text-mitra-text">About MannMitra (Demo Mode):</strong>{' '}
            MannMitra is a hackathon prototype designed for young adults in
            India. Mitra runs in Demo Conversation Mode with contextual,
            empathetic scripted responses, and Mitra Circles use simulated demo
            participants. It does not diagnose or treat mental-health conditions.
          </div>
        </div>
      </Card>

      {/* Reset Demo Data */}
      <Card className="border-red-500/40 bg-red-950/35">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-red-200">
              Reset Demo Data
            </h2>
            <p className="text-xs text-red-200/80 mt-0.5">
              Clears your saved mood, chat history, circles, completed steps,
              coins, and reflections from this browser.
            </p>
          </div>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setConfirmResetOpen(true)}
            className="shrink-0"
          >
            <Trash2 className="w-4 h-4" />
            <span>Reset Data</span>
          </Button>
        </div>
      </Card>

      <Modal
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Reset all local demo data?"
      >
        <p className="text-sm text-mitra-muted leading-relaxed mb-5">
          This will permanently clear your local MannMitra progress, private
          reflections, chat messages, and circle memberships in this browser.
        </p>
        <div className="flex justify-end gap-2.5">
          <Button
            variant="ghost"
            onClick={() => setConfirmResetOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              onResetAllData();
              setNameInput('Mitra Member');
              setConfirmResetOpen(false);
            }}
          >
            Yes, Reset Everything
          </Button>
        </div>
      </Modal>
    </div>
  );
};

