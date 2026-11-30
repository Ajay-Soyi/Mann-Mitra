import React from 'react';
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { Button } from '../components/common/Button';

interface WelcomeProps {
  onEnter: () => void;
}

export const Welcome: React.FC<WelcomeProps> = ({ onEnter }) => {
  return (
    <div className="min-h-screen bg-mitra-cream flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-[#111A2E] rounded-3xl border border-[#1E2D4A] shadow-card p-6 sm:p-8 text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#192540] border border-[#283B63] text-cyan-300 text-xs font-medium mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Demo Prototype • No login required</span>
        </div>

        <div className="flex justify-center mb-4">
          <Logo size={64} />
        </div>

        <h1 className="text-3xl font-bold text-mitra-text tracking-tight">
          MannMitra
        </h1>
        <p className="text-mitra-primary font-medium text-base mt-1.5">
          A little support, one step at a time.
        </p>

        <p className="text-sm sm:text-base text-mitra-muted leading-relaxed mt-5 mb-7">
          A safe space to express yourself, find small steps forward and connect
          with people who understand.
        </p>

        <Button
          size="lg"
          fullWidth
          onClick={onEnter}
          className="text-base"
        >
          <span>Enter MannMitra</span>
          <ArrowRight className="w-5 h-5" />
        </Button>

        <div className="mt-6 pt-5 border-t border-mitra-border flex items-start gap-2.5 text-left">
          <ShieldCheck className="w-4 h-4 text-mitra-primary shrink-0 mt-0.5" />
          <p className="text-xs text-mitra-muted leading-relaxed">
            Your reflections and conversations stay local to this browser.
            MannMitra is a wellbeing companion prototype, not a clinical or
            emergency service.
          </p>
        </div>
      </div>
    </div>
  );
};

