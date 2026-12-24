import { ArrowRight, Github } from 'lucide-react';
import { Button } from '../ui/Button';

interface FinalCtaProps {
  onStartBuilding: () => void;
  onOpenRepo: () => void;
}

export function FinalCta({ onStartBuilding, onOpenRepo }: FinalCtaProps) {
  return (
    <section className="relative overflow-hidden py-20 sm:py-24">
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[280px]"
        style={{
          background:
            'radial-gradient(45% 65% at 50% 100%, rgba(155, 138, 255, 0.08) 0%, rgba(113, 154, 255, 0.025) 48%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[680px] px-5 text-center sm:px-6">
        <h2 className="text-[30px] font-semibold leading-[1.1] tracking-[-0.035em] text-ink-primary sm:text-[40px] text-balance">
          Build a profile that
          <br className="hidden sm:block" /> speaks for your work.
        </h2>
        <p className="mx-auto mt-4 max-w-[460px] text-[15px] leading-[1.6] text-ink-secondary">
          Start with a curated theme or compose your README from scratch. Free, open source, and
          pure Markdown.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" size="lg" onClick={onStartBuilding}>
            <span>Start Building</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="lg" onClick={onOpenRepo}>
            <Github className="h-4 w-4" />
            <span>View on GitHub</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
