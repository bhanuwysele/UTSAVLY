import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { Surface } from "./ui/controls";
import { AtmosphericCanvas } from "./ui/AtmosphericCanvas";
import { PageTransition } from "./ui/PageTransition";
import { BRAND_CONFIG } from "../data/brand";
export function AuthPanel({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <PageTransition>
      <section className="relative min-h-[calc(100vh-72px)] flex items-center justify-center py-12 px-4 sm:px-6 overflow-hidden">
        <AtmosphericCanvas variant="hero" />

        <div className="relative z-10 w-full max-w-md">
          <Surface>
            {/* Brand Header */}
            <div className="text-center mb-6">
              <Link
                to="/"
                className="inline-flex items-center gap-2.5 group mb-4"
              >
                <div className="w-10 h-10 rounded-xl luxury-gradient-btn text-cream flex items-center justify-center shadow-[0_4px_16px_rgba(133,14,46,0.28)]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <span className="font-serif-editorial text-2xl font-bold tracking-tight text-burgundy block leading-none">
                    {BRAND_CONFIG.name}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-burgundy font-bold">
                    {BRAND_CONFIG.city}
                  </span>
                </div>
              </Link>

              <h1 className="font-serif-editorial text-3xl font-semibold text-espresso">
                {title}
              </h1>
              <p className="text-sm text-[var(--ui-color-muted)] mt-1">
                {description}
              </p>
            </div>

            {children}
          </Surface>
        </div>
      </section>
    </PageTransition>
  );
}
