import { useState } from 'react';
import { Menu, Star, X } from 'lucide-react';
import { NAV_LINKS } from '../../config/site';
import { useScrolled } from '../../hooks/useScrolled';
import { cn } from '../../lib/utils';
import { BrandMark } from '../ui/BrandMark';
import { Button } from '../ui/Button';

interface NavbarProps {
  onOpenRepo: () => void;
  onStartBuilding: () => void;
}

export function Navbar({ onOpenRepo, onStartBuilding }: NavbarProps) {
  const scrolled = useScrolled(16);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 transition-colors duration-200',
        scrolled
          ? 'border-b border-line bg-canvas/90 backdrop-blur-md'
          : 'border-b border-transparent bg-canvas/60 backdrop-blur-[2px]'
      )}
    >
      <div className="mx-auto flex h-[60px] max-w-[1200px] items-center justify-between px-5 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="rounded-[8px] focus-visible:outline-offset-4"
          aria-label="ProfileCraft home"
        >
          <BrandMark />
        </a>

        <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-[7px] px-3 py-1.5 text-[13.5px] font-medium text-ink-secondary transition-colors duration-150 hover:bg-surface/70 hover:text-ink-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenRepo}
            className="text-ink-secondary hover:text-ink-primary"
          >
            <Star className="h-3.5 w-3.5 text-accent-violet" />
            <span>Star on GitHub</span>
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-line bg-surface text-ink-secondary transition-colors duration-150 hover:text-ink-primary md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-b border-line bg-surface px-5 py-4 md:hidden pc-animate-in">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-[8px] px-3 py-2 text-[14px] font-medium text-ink-secondary transition-colors hover:bg-surface-elevated hover:text-ink-primary"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4">
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setMobileOpen(false);
                onStartBuilding();
              }}
              className="w-full"
            >
              Start Building →
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => {
                setMobileOpen(false);
                onOpenRepo();
              }}
              className="w-full"
            >
              <Star className="h-3.5 w-3.5 text-accent-violet" />
              <span>Star on GitHub</span>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
