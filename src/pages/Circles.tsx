import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Sparkles,
  Heart,
  TrendingUp,
  Users,
  MessageSquare,
  Flag,
  Trash2,
  Send,
  ShieldCheck,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { Circle, CircleCategory, CircleMessage } from '../types';
import { CIRCLES_DATA } from '../data/circles';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';

interface CirclesProps {
  displayName: string;
  selectedCircleId: string | null;
  onSelectCircle: (id: string | null) => void;
  joinedCircleIds: string[];
  userCircleMessages: Record<string, CircleMessage[]>;
  reportedMessageIds: string[];
  onJoinCircle: (circleId: string, circleName: string) => void;
  onLeaveCircle: (circleId: string) => void;
  onPostMessage: (circleId: string, text: string) => void;
  onDeleteMessage: (circleId: string, messageId: string) => void;
  onReportMessage: (messageId: string) => void;
}

const CATEGORY_ICONS: Record<CircleCategory, typeof BookOpen> = {
  academic: BookOpen,
  career: Briefcase,
  confidence: Sparkles,
  loneliness: Heart,
  growth: TrendingUp,
};

export const Circles: React.FC<CirclesProps> = ({
  displayName,
  selectedCircleId,
  onSelectCircle,
  joinedCircleIds,
  userCircleMessages,
  reportedMessageIds,
  onJoinCircle,
  onLeaveCircle,
  onPostMessage,
  onDeleteMessage,
  onReportMessage,
}) => {
  const [messageInput, setMessageInput] = useState('');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const activeCircle: Circle | undefined = CIRCLES_DATA.find(
    (c) => c.id === selectedCircleId
  );

  if (activeCircle) {
    const Icon = CATEGORY_ICONS[activeCircle.category];
    const isJoined = joinedCircleIds.includes(activeCircle.id);
    const currentCount = activeCircle.baseMemberCount + (isJoined ? 1 : 0);
    const isFull = !isJoined && currentCount >= activeCircle.maxCapacity;

    const customMessages = userCircleMessages[activeCircle.id] ?? [];
    const allMessages = [...activeCircle.demoMessages, ...customMessages];
    const memberList = isJoined
      ? [`${displayName} (You)`, ...activeCircle.demoMembers]
      : activeCircle.demoMembers;

    const handleJoinClick = () => {
      if (isFull) return;
      onJoinCircle(activeCircle.id, activeCircle.name);
      setStatusBanner(`You joined ${activeCircle.name}.`);
      setTimeout(() => setStatusBanner(null), 3000);
    };

    const handleLeaveClick = () => {
      onLeaveCircle(activeCircle.id);
      setStatusBanner(`You left ${activeCircle.name}.`);
      setTimeout(() => setStatusBanner(null), 3000);
    };

    const handleSendMessage = (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = messageInput.trim();
      if (!trimmed) return;
      onPostMessage(activeCircle.id, trimmed);
      setMessageInput('');
    };

    return (
      <div className="space-y-4">
        <button
          onClick={() => onSelectCircle(null)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-mitra-dark hover:text-mitra-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all circles</span>
        </button>

        {/* Simulated community disclosure */}
        <div className="rounded-xl bg-mitra-lavender/60 border border-mitra-primary/20 px-3.5 py-2.5 text-xs text-mitra-dark flex items-start gap-2">
          <Info className="w-4 h-4 text-mitra-primary shrink-0 mt-0.5" />
          <span>
            <strong>Demo Community Notice:</strong> This is a simulated
            single-browser demo circle. Participants marked (Demo) are sample
            profiles, not live users. Your messages are saved locally in your
            browser.
          </span>
        </div>

        {statusBanner && (
          <div className="rounded-xl bg-mitra-green text-mitra-greenText px-3.5 py-2.5 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusBanner}</span>
          </div>
        )}

        {/* Circle Header Card */}
        <Card>
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-mitra-lavender text-mitra-primary flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-mitra-text">
                  {activeCircle.name}
                </h1>
                <p className="text-sm text-mitra-muted mt-1">
                  {activeCircle.description}
                </p>
                <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-mitra-dark bg-mitra-cream px-2.5 py-1 rounded-full border border-mitra-border">
                  <Users className="w-3.5 h-3.5 text-mitra-primary" />
                  <span>
                    {currentCount}/{activeCircle.maxCapacity} members
                  </span>
                </div>
              </div>
            </div>

            <div className="shrink-0">
              {isJoined ? (
                <Button variant="secondary" size="sm" onClick={handleLeaveClick}>
                  Leave Circle
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  disabled={isFull}
                  onClick={handleJoinClick}
                >
                  {isFull ? 'Circle Full' : 'Join Circle'}
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-mitra-border">
            <div className="p-3 rounded-xl bg-mitra-cream">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-mitra-primary">
                Weekly Discussion Prompt
              </div>
              <p className="text-sm text-mitra-text mt-1 leading-relaxed">
                {activeCircle.weeklyPrompt}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-400/30">
              <div className="text-[11px] font-mono font-semibold uppercase tracking-wide text-emerald-300">
                Shared Guild Challenge (Optional)
              </div>
              <p className="text-sm text-mitra-text mt-1 leading-relaxed">
                {activeCircle.weeklyActivity}
              </p>
              <div className="text-[11px] font-mono text-emerald-300/80 mt-2">
                Group Milestone: {allMessages.length} supportive check-ins shared
              </div>
            </div>
          </div>
        </Card>

        {/* Discussion Area */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-mitra-text flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-mitra-primary" />
              <span>Group Discussion</span>
            </h2>
            <span className="text-xs text-mitra-muted">
              {allMessages.length} messages
            </span>
          </div>

          <div className="space-y-3">
            {allMessages.map((msg) => {
              const isReported = reportedMessageIds.includes(msg.id);
              return (
                <div
                  key={msg.id}
                  className={`p-3.5 rounded-xl border ${
                    msg.isCurrentUser
                      ? 'bg-mitra-lavender/45 border-mitra-primary/25'
                      : 'bg-mitra-cream/70 border-mitra-border'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-mitra-dark">
                        {msg.isCurrentUser ? displayName : msg.authorName}
                      </span>
                      {msg.isCurrentUser && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-mitra-primary text-white">
                          You
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-mitra-muted">
                      {msg.timestamp}
                    </span>
                  </div>

                  <p className="text-sm text-mitra-text leading-relaxed">
                    {isReported
                      ? 'Message hidden after local demo report.'
                      : msg.text}
                  </p>

                  <div className="flex justify-end gap-3 mt-2">
                    {msg.isCurrentUser ? (
                      <button
                        onClick={() => onDeleteMessage(activeCircle.id, msg.id)}
                        className="inline-flex items-center gap-1 text-[11px] text-red-600 hover:underline"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    ) : isReported ? (
                      <span className="text-[11px] text-mitra-muted">
                        Reported (local demo state)
                      </span>
                    ) : (
                      <button
                        onClick={() => onReportMessage(msg.id)}
                        className="inline-flex items-center gap-1 text-[11px] text-mitra-muted hover:text-red-600 transition-colors"
                      >
                        <Flag className="w-3 h-3" />
                        <span>Report</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {isJoined ? (
            <form onSubmit={handleSendMessage} className="flex gap-2 pt-2">
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="Share a supportive thought with the circle…"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-mitra-border bg-mitra-cream/60 text-sm text-mitra-text focus:outline-none focus:ring-2 focus:ring-mitra-primary/40"
              />
              <Button
                type="submit"
                variant="primary"
                disabled={!messageInput.trim()}
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Post</span>
              </Button>
            </form>
          ) : (
            <div className="p-3 rounded-xl bg-mitra-cream text-xs text-mitra-muted text-center">
              {isFull
                ? 'This circle has reached its small-group capacity of 15 members.'
                : 'Join this circle to share a message in the discussion.'}
            </div>
          )}
        </Card>

        {/* Members & Guidelines */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card>
            <h3 className="text-sm font-semibold text-mitra-text mb-2.5">
              Circle Members ({currentCount}/{activeCircle.maxCapacity})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {memberList.map((member) => (
                <span
                  key={member}
                  className="text-xs px-2.5 py-1 rounded-full bg-mitra-cream border border-mitra-border text-mitra-text"
                >
                  {member}
                </span>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-mitra-text mb-2.5 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-mitra-primary" />
              <span>Circle Guidelines</span>
            </h3>
            <ul className="space-y-1.5 text-xs text-mitra-muted">
              {activeCircle.guidelines.map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <span className="text-mitra-primary font-bold">•</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-mitra-text tracking-tight">
          Mitra Circles
        </h1>
        <p className="text-sm text-mitra-muted mt-1">
          Small peer groups (10–15 members max) to share and feel less alone.
        </p>
      </div>

      <div className="rounded-2xl bg-mitra-lavender/65 border border-mitra-primary/20 p-3.5 text-xs text-mitra-dark flex items-start gap-2.5">
        <Info className="w-4 h-4 text-mitra-primary shrink-0 mt-0.5" />
        <span>
          <strong>Demo Community Data:</strong> Circle counts and sample
          messages are simulated locally in this browser—not live multi-user
          rooms.
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {CIRCLES_DATA.map((circle) => {
          const Icon = CATEGORY_ICONS[circle.category];
          const isJoined = joinedCircleIds.includes(circle.id);
          const count = circle.baseMemberCount + (isJoined ? 1 : 0);
          const isFull = !isJoined && count >= circle.maxCapacity;

          return (
            <Card key={circle.id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-mitra-lavender text-mitra-primary flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                      isJoined
                        ? 'bg-mitra-green text-mitra-greenText'
                        : isFull
                        ? 'bg-mitra-peach text-mitra-peachText'
                        : 'bg-mitra-cream text-mitra-muted border border-mitra-border'
                    }`}
                  >
                    {isJoined
                      ? 'Joined'
                      : isFull
                      ? 'At Capacity'
                      : `${count}/${circle.maxCapacity} members`}
                  </span>
                </div>

                <h2 className="text-base font-bold text-mitra-text">
                  {circle.name}
                </h2>
                <p className="text-xs sm:text-sm text-mitra-muted mt-1 leading-relaxed">
                  {circle.description}
                </p>

                <div className="mt-3 p-2.5 rounded-xl bg-mitra-cream text-xs text-mitra-text">
                  <span className="font-semibold text-mitra-primary">
                    Weekly activity:{' '}
                  </span>
                  {circle.weeklyActivity}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-mitra-border flex items-center justify-between gap-2">
                <span className="text-xs text-mitra-muted">
                  {count}/{circle.maxCapacity} spots filled
                </span>
                <Button
                  variant={isJoined ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={() => onSelectCircle(circle.id)}
                >
                  {isJoined ? 'View Circle' : isFull ? 'View Circle' : 'Open & Join'}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

