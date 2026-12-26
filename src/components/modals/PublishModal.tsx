import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  EyeOff,
  Github,
  Globe,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type { SupabaseAuthState } from '../../hooks/useSupabaseAuth';
import { MAX_PORTFOLIO_PAYLOAD_BYTES, validateSharedPortfolio } from '../../lib/portfolioSchema';
import {
  createPortfolio,
  deletePortfolio,
  fetchMyPortfolio,
  unpublishPortfolio,
  updatePortfolio,
  type PublishedPortfolioRecord,
} from '../../lib/portfolioService';
import { cn } from '../../lib/utils';
import type { SharedPortfolio } from '../../types/reality';

interface PublishModalProps {
  open: boolean;
  portfolio: SharedPortfolio;
  auth: SupabaseAuthState;
  onClose: () => void;
  onNotify: (message: string, tone?: 'success' | 'info') => void;
}

export function PublishModal({ open, portfolio, auth, onClose, onNotify }: PublishModalProps) {
  const [record, setRecord] = useState<PublishedPortfolioRecord | null>(null);
  const [loadingRecord, setLoadingRecord] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const validation = useMemo(() => {
    const candidate: SharedPortfolio = auth.githubIdentity
      ? {
          ...portfolio,
          identity: {
            ...portfolio.identity,
            username: auth.githubIdentity.login,
          },
        }
      : portfolio;
    return validateSharedPortfolio(candidate);
  }, [portfolio, auth.githubIdentity]);

  // Capture-phase Escape closes only this modal, not the outer workspace dialog.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose]);

  const loadOwnerRecord = useCallback(async () => {
    if (!auth.user || !auth.configured) {
      setRecord(null);
      return;
    }
    setLoadingRecord(true);
    setActionError(null);
    const res = await fetchMyPortfolio(auth.user);
    if (res.ok) {
      setRecord(res.data);
    } else {
      setActionError(res.message);
    }
    setLoadingRecord(false);
  }, [auth.user, auth.configured]);

  useEffect(() => {
    if (open) {
      setConfirmDelete(false);
      setActionError(null);
      void loadOwnerRecord();
    }
  }, [open, loadOwnerRecord]);

  if (!open) return null;

  const publicPath = auth.githubIdentity ? `/p/${auth.githubIdentity.normalizedSlug}` : null;
  const usernameDiffers =
    auth.githubIdentity &&
    portfolio.identity.username.trim().toLowerCase() !== auth.githubIdentity.normalizedSlug;

  const handlePublish = async () => {
    if (!auth.user) return;
    setBusyAction('publish');
    setActionError(null);
    const res = record
      ? await updatePortfolio(auth.user, portfolio, true)
      : await createPortfolio(auth.user, portfolio, true);
    if (res.ok) {
      setRecord(res.data);
      onNotify(
        record ? `Updated /p/${res.data.slug}` : `Published /p/${res.data.slug}`,
        'success'
      );
    } else {
      setActionError(res.message);
    }
    setBusyAction(null);
  };

  const handleUnpublish = async () => {
    if (!auth.user) return;
    setBusyAction('unpublish');
    setActionError(null);
    const res = await unpublishPortfolio(auth.user);
    if (res.ok) {
      setRecord(res.data);
      onNotify('Portfolio unpublished (local draft kept intact)', 'info');
    } else {
      setActionError(res.message);
    }
    setBusyAction(null);
  };

  const handleDelete = async () => {
    if (!auth.user) return;
    setBusyAction('delete');
    setActionError(null);
    const res = await deletePortfolio(auth.user);
    if (res.ok) {
      setRecord(null);
      setConfirmDelete(false);
      onNotify('Published portfolio deleted (local draft kept intact)', 'info');
    } else {
      setActionError(res.message);
    }
    setBusyAction(null);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#06070A]/80 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-label="Publish public portfolio"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[460px] rounded-[12px] border border-line-strong bg-[#0E1016] shadow-panel pc-animate-in">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-accent-violet" />
              <h2 className="text-[14.5px] font-semibold tracking-tight text-ink-primary">
                Publish Public Portfolio
              </h2>
            </div>
            <p className="mt-1 text-[12px] text-ink-secondary">
              Save a validated snapshot to a shareable URL. Local drafts never auto-publish.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close publish dialog"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] text-ink-muted transition-colors hover:bg-surface hover:text-ink-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-5 py-4">
          {!auth.configured && (
            <div className="rounded-[9px] border border-amber-500/25 bg-amber-500/[0.06] p-3.5 text-[12.5px] leading-relaxed text-amber-200/90">
              <div className="flex items-center gap-2 font-medium text-amber-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>Supabase is not configured</span>
              </div>
              <p className="mt-1.5 text-[12px] text-amber-100/80">
                {auth.configReason ??
                  'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local and restart the server.'}{' '}
                Your local Studio Mode and Reality Mode drafts continue working normally.
              </p>
            </div>
          )}

          {auth.configured && !auth.user && (
            <div className="space-y-3">
              <div className="rounded-[9px] border border-line bg-canvas/80 p-3.5 text-[12.5px] leading-relaxed text-ink-secondary">
                <div className="flex items-center gap-2 font-medium text-ink-primary">
                  <ShieldCheck className="h-4 w-4 text-accent-violet" />
                  <span>GitHub verification required to publish</span>
                </div>
                <p className="mt-1.5 text-[12px] text-ink-muted">
                  Editing stays completely free without signing in. Sign in with GitHub so your{' '}
                  <span className="font-mono text-ink-secondary">/p/username</span> URL is strictly
                  bound to your verified GitHub account.
                </p>
              </div>

              {auth.error && (
                <div className="flex items-start gap-2 rounded-[8px] border border-rose-500/30 bg-rose-500/[0.08] px-3 py-2 text-[12px] text-rose-200">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{auth.error}</span>
                </div>
              )}

              <button
                type="button"
                disabled={auth.loading}
                onClick={() => void auth.signInWithGitHub()}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-[8px] bg-[#F3F4F8] px-4 text-[12.5px] font-semibold text-[#0B0C10] transition-colors hover:bg-white disabled:opacity-60"
              >
                {auth.loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Github className="h-4 w-4" />
                )}
                <span>{auth.loading ? 'Connecting to GitHub…' : 'Sign in with GitHub'}</span>
              </button>
            </div>
          )}

          {auth.configured && auth.user && (
            <div className="space-y-3.5">
              {/* Verified identity card */}
              <div className="flex items-center justify-between gap-3 rounded-[9px] border border-line bg-canvas/80 px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  {auth.githubIdentity?.avatarUrl ? (
                    <img
                      src={auth.githubIdentity.avatarUrl}
                      alt={auth.githubIdentity.login}
                      className="h-8 w-8 shrink-0 rounded-[7px] border border-line object-cover"
                    />
                  ) : (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border border-line bg-surface text-ink-secondary">
                      <Github className="h-4 w-4" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-ink-primary">
                      <span className="truncate">
                        {auth.githubIdentity ? `@${auth.githubIdentity.login}` : 'Unverified account'}
                      </span>
                      {auth.githubIdentity && (
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      )}
                    </div>
                    <div className="truncate font-mono text-[10.5px] text-ink-muted">
                      {auth.githubIdentity
                        ? `Verified via ${auth.githubIdentity.sourceField}`
                        : 'Missing GitHub identity metadata'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void auth.signOut()}
                  disabled={auth.loading || busyAction !== null}
                  className="inline-flex h-7 shrink-0 items-center gap-1 rounded-[6px] border border-line bg-surface px-2.5 text-[11.5px] text-ink-secondary transition-colors hover:border-line-strong hover:text-ink-primary disabled:opacity-50"
                >
                  <LogOut className="h-3 w-3" />
                  <span>Sign out</span>
                </button>
              </div>

              {!auth.githubIdentity && (
                <div className="flex items-start gap-2 rounded-[8px] border border-amber-500/25 bg-amber-500/[0.06] px-3 py-2 text-[12px] text-amber-200">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    Could not verify a GitHub login from your OAuth identity row. Sign out and sign
                    in with GitHub again before publishing.
                  </span>
                </div>
              )}

              {usernameDiffers && auth.githubIdentity && (
                <div className="rounded-[8px] border border-line bg-surface/60 px-3 py-2 text-[11.5px] leading-relaxed text-ink-secondary">
                  Your local draft username is{' '}
                  <span className="font-mono text-ink-primary">@{portfolio.identity.username}</span>
                  . The published snapshot will be bound to your verified GitHub account{' '}
                  <span className="font-mono text-ink-primary">@{auth.githubIdentity.login}</span>{' '}
                  without altering your local draft.
                </div>
              )}

              {/* Validation & payload size */}
              <div className="flex items-center justify-between rounded-[8px] border border-line-subtle bg-surface/40 px-3 py-2 text-[11.5px]">
                <span className="text-ink-muted">Validated snapshot size</span>
                <span
                  className={cn(
                    'font-mono tabular-nums',
                    validation.ok ? 'text-ink-secondary' : 'text-rose-300'
                  )}
                >
                  {validation.ok
                    ? `${(validation.byteSize / 1024).toFixed(1)} KB / ${MAX_PORTFOLIO_PAYLOAD_BYTES / 1024} KB`
                    : 'Invalid'}
                </span>
              </div>

              {!validation.ok && (
                <div className="flex items-start gap-2 rounded-[8px] border border-rose-500/30 bg-rose-500/[0.08] px-3 py-2 text-[12px] text-rose-200">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{validation.error}</span>
                </div>
              )}

              {/* Live status */}
              {loadingRecord ? (
                <div className="flex items-center gap-2 py-2 text-[12px] text-ink-muted">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Checking current published status…</span>
                </div>
              ) : record ? (
                <div className="flex items-center justify-between gap-2 rounded-[8px] border border-line bg-surface/60 px-3 py-2.5 text-[12px]">
                  <div className="flex min-w-0 items-center gap-2">
                    {record.is_published ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <EyeOff className="h-4 w-4 shrink-0 text-ink-muted" />
                    )}
                    <div className="min-w-0">
                      <div className="font-medium text-ink-primary">
                        {record.is_published ? 'Live' : 'Unpublished'}
                      </div>
                      <div className="truncate font-mono text-[10.5px] text-ink-muted">
                        /p/{record.slug}
                      </div>
                    </div>
                  </div>
                  {record.is_published && (
                    <a
                      href={`/p/${record.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 rounded-[6px] border border-line bg-canvas px-2.5 py-1 text-[11.5px] font-medium text-ink-primary transition-colors hover:border-line-strong"
                    >
                      <span>View</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                </div>
              ) : (
                publicPath && (
                  <div className="flex items-center justify-between rounded-[8px] border border-dashed border-line px-3 py-2 text-[12px] text-ink-muted">
                    <span>Not published yet</span>
                    <span className="font-mono text-[11px] text-ink-secondary">{publicPath}</span>
                  </div>
                )
              )}

              {(actionError || auth.error) && (
                <div className="flex items-start gap-2 rounded-[8px] border border-rose-500/30 bg-rose-500/[0.08] px-3 py-2 text-[12px] text-rose-200">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{actionError ?? auth.error}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={!auth.githubIdentity || !validation.ok || busyAction !== null || loadingRecord}
                  onClick={() => void handlePublish()}
                  className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-[7px] bg-accent-violet px-3.5 text-[12px] font-semibold text-[#0B0C10] transition-colors hover:bg-accent-violet-hover disabled:opacity-50"
                >
                  {busyAction === 'publish' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : record ? (
                    <RefreshCw className="h-3.5 w-3.5" />
                  ) : (
                    <Globe className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {record
                      ? record.is_published
                        ? 'Update Snapshot'
                        : 'Republish'
                      : 'Publish Portfolio'}
                  </span>
                </button>

                {record?.is_published && (
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => void handleUnpublish()}
                    className="inline-flex h-8 items-center gap-1.5 rounded-[7px] border border-line bg-surface px-3 text-[12px] font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink-primary disabled:opacity-50"
                  >
                    {busyAction === 'unpublish' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                    <span>Unpublish</span>
                  </button>
                )}

                {record && !confirmDelete && (
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => setConfirmDelete(true)}
                    aria-label="Delete published portfolio"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[7px] border border-line bg-surface text-ink-muted transition-colors hover:border-rose-500/40 hover:text-rose-300 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {record && confirmDelete && (
                <div className="flex items-center justify-between gap-2 rounded-[8px] border border-rose-500/30 bg-rose-500/[0.08] px-3 py-2 text-[12px] text-rose-200">
                  <span>Delete published URL? Local drafts stay safe.</span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-[5px] px-2 py-1 text-[11px] text-ink-secondary hover:text-ink-primary"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={busyAction === 'delete'}
                      onClick={() => void handleDelete()}
                      className="rounded-[5px] bg-rose-500/90 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
                    >
                      {busyAction === 'delete' ? 'Deleting…' : 'Delete'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
