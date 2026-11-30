import React, { useState } from 'react';
import {
  HeartHandshake,
  Info,
  PhoneCall,
  Calendar,
  Globe,
  UserCheck,
  Users,
  BookOpen,
} from 'lucide-react';
import { SUPPORT_LISTINGS, EMERGENCY_HELPLINES } from '../data/support';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { SupportListing } from '../types';

export const ProfessionalSupport: React.FC = () => {
  const [selectedListing, setSelectedListing] = useState<SupportListing | null>(
    null
  );

  const getIcon = (type: SupportListing['type']) => {
    switch (type) {
      case 'individual':
        return UserCheck;
      case 'group':
        return Users;
      case 'educational':
        return BookOpen;
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-mitra-text tracking-tight">
          You don&apos;t have to figure everything out alone.
        </h1>
        <p className="text-sm text-mitra-muted mt-1">
          Professional guidance can be helpful when you need more support.
        </p>
      </div>

      {/* Prototype disclosure */}
      <div className="rounded-2xl bg-mitra-lavender/70 border border-mitra-primary/20 p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-mitra-dark shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-mitra-dark leading-relaxed">
          <strong>Prototype Notice:</strong> MannMitra does not provide medical
          treatment, therapy, or live booking. The listings below are{' '}
          <strong>illustrative demo examples</strong> to show how professional
          support options could fit alongside self-reflection.
        </div>
      </div>

      {/* Illustrative Listings */}
      <div className="space-y-3.5">
        {SUPPORT_LISTINGS.map((item) => {
          const Icon = getIcon(item.type);
          return (
            <Card key={item.id}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-mitra-peach text-mitra-peachText">
                    Illustrative demo listing — not an actual provider or
                    confirmed appointment
                  </div>

                  <div className="flex items-start gap-3 pt-1">
                    <div className="w-10 h-10 rounded-xl bg-mitra-lavender text-mitra-primary flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-mitra-text">
                        {item.title}
                      </h2>
                      <p className="text-xs font-medium text-mitra-primary">
                        {item.providerName}
                      </p>
                      <p className="text-xs text-mitra-muted">{item.role}</p>
                    </div>
                  </div>

                  <p className="text-sm text-mitra-text/90 leading-relaxed">
                    {item.description}
                  </p>

                  <div className="flex flex-wrap gap-3 text-xs text-mitra-muted pt-1">
                    <span className="inline-flex items-center gap-1">
                      <HeartHandshake className="w-3.5 h-3.5 text-mitra-primary" />
                      {item.format}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-mitra-primary" />
                      {item.schedule}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5 text-mitra-primary" />
                      {item.languages.join(', ')}
                    </span>
                  </div>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  className="shrink-0"
                  onClick={() => setSelectedListing(item)}
                >
                  Learn more
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Real India Helplines */}
      <Card>
        <div className="flex items-center gap-2 mb-3">
          <PhoneCall className="w-5 h-5 text-mitra-primary" />
          <h2 className="text-base font-semibold text-mitra-text">
            Immediate & Free Helplines (India)
          </h2>
        </div>
        <p className="text-xs text-mitra-muted mb-3">
          If you or someone you know is in distress or needs urgent support,
          please reach out to a trusted person or these public helplines:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {EMERGENCY_HELPLINES.map((line) => (
            <div
              key={line.name}
              className="p-3 rounded-xl bg-mitra-cream border border-mitra-border"
            >
              <div className="text-xs font-semibold text-mitra-text">
                {line.name}
              </div>
              <div className="text-sm font-bold text-mitra-primary mt-0.5">
                {line.number}
              </div>
              <div className="text-[11px] text-mitra-muted mt-1 leading-snug">
                {line.note}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal
        isOpen={selectedListing !== null}
        onClose={() => setSelectedListing(null)}
        title={selectedListing?.title ?? 'Support Details'}
      >
        {selectedListing && (
          <div className="space-y-3 text-sm text-mitra-text">
            <div className="p-3 rounded-xl bg-mitra-peach/50 text-mitra-peachText text-xs font-medium">
              Illustrative demo listing — not an actual provider or confirmed
              appointment. No booking or payment is processed in this prototype.
            </div>
            <p className="text-mitra-muted leading-relaxed">
              {selectedListing.description}
            </p>
            <div className="text-xs text-mitra-muted space-y-1 bg-mitra-cream p-3 rounded-xl">
              <div>
                <strong>Format:</strong> {selectedListing.format}
              </div>
              <div>
                <strong>Schedule:</strong> {selectedListing.schedule}
              </div>
              <div>
                <strong>Languages:</strong> {selectedListing.languages.join(', ')}
              </div>
            </div>
            <Button
              fullWidth
              variant="primary"
              onClick={() => setSelectedListing(null)}
            >
              Close
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
};

