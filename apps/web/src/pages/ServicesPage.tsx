import { useApp } from "../context/AppContext";
import { matchesDiscovery } from "@utsavly/shared";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, Search, Sparkles } from "lucide-react";
import {
  ESSENTIAL_CATEGORIES,
  OPTIONAL_CATEGORIES,
  SPECIALIZED_CATEGORIES,
} from "../data/categories";
import { formatINR } from "../utils/format";
import { CategoryIcon } from "../components/ui/CategoryIcon";
import { SafeImage } from "../components/ui/SafeImage";
import { PageTransition } from "../components/ui/PageTransition";
import { CategorySlug } from "../types";

export const ServicesPage: React.FC = () => {
  const { vendors } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [selectedExp, setSelectedExp] = useState<CategorySlug[]>([]);

  const filterCat = (name: string, desc: string) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return name.toLowerCase().includes(q) || desc.toLowerCase().includes(q);
  };

  const essentials = ESSENTIAL_CATEGORIES.filter((c) =>
    filterCat(c.name, c.description),
  );
  const specialized = SPECIALIZED_CATEGORIES.filter((c) =>
    filterCat(c.name, c.description),
  );
  const optionals = OPTIONAL_CATEGORIES.filter((c) =>
    filterCat(c.name, c.description),
  );

  const toggleExp = (slug: CategorySlug) => {
    setSelectedExp((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  };

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-wine">
              33 Celebration Categories
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-ink mt-1">
              Every Service & Experience in One Place
            </h1>
            <p className="text-sm text-soft mt-1.5 max-w-2xl">
              Start with essential pillars like venues, catering, decor, and
              photography — then add specialized craft setups, celebrity
              appearances, or live performers.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-control absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search services"
              placeholder="Search services..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-shell text-ink placeholder:text-control rounded-xl focus:outline-none focus:border-wine"
            />
          </div>
        </div>

        {!essentials.length && !specialized.length && !optionals.length && (
          <div role="status" className="py-6 text-center">
            No services match your search.{" "}
            <button
              type="button"
              className="font-semibold underline"
              onClick={() => setQuery("")}
            >
              Clear search
            </button>
          </div>
        )}
        {/* Essential Services */}
        <section className="space-y-5">
          <div className="flex items-center justify-between border-b border-shell/60 pb-3">
            <div>
              <h2 className="font-serif-editorial text-2xl font-semibold text-ink">
                Essential Services ({essentials.length})
              </h2>
              <p className="text-xs text-muted">
                Core venues, food, styling, and memory makers
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {essentials.map((cat) => (
              <Link
                key={cat.slug}
                to={`/explore?category=${cat.slug}`}
                className="group glass-card rounded-2xl overflow-hidden hover:-translate-y-0.5 hover:border-wine transition-all flex flex-col"
              >
                <div className="aspect-[16/9] overflow-hidden bg-deep relative">
                  <SafeImage
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 w-9 h-9 rounded-xl bg-cream/95 border border-shell text-wine flex items-center justify-center shadow-sm">
                    <CategoryIcon name={cat.iconName} className="w-4 h-4" />
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif-editorial text-lg font-semibold text-ink group-hover:text-wine">
                        {cat.name}
                      </h3>
                      <span className="text-xs font-medium text-muted">
                        {
                          vendors.filter((v) =>
                            matchesDiscovery(v, { category: cat.slug }),
                          ).length
                        }{" "}
                        sample listings
                      </span>
                    </div>
                    <p className="text-xs text-soft mt-1.5 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-shell/60 flex items-center justify-between text-xs">
                    <span className="font-semibold text-wine">
                      Est. from {formatINR(cat.startingFrom)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-wine">
                      Explore <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Specialized BRD Services */}
        <section className="space-y-5">
          <div className="flex items-center justify-between border-b border-shell/60 pb-3">
            <div>
              <h2 className="font-serif-editorial text-2xl font-semibold text-ink">
                Specialized Celebration Services ({specialized.length})
              </h2>
              <p className="text-xs text-muted">
                Celebrity appearances, equipment & outfit rentals, themed
                miniature setups, pre-wedding locations & livestreaming
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {specialized.map((cat) => (
              <Link
                key={cat.slug}
                to={
                  cat.slug === "celebrity-appearances"
                    ? "/celebrities"
                    : cat.slug === "equipment-rentals"
                      ? "/rentals"
                      : cat.slug === "digital-invitations-gifting"
                        ? "/invitations"
                        : `/explore?category=${cat.slug}`
                }
                className="group glass-card rounded-2xl overflow-hidden hover:-translate-y-0.5 hover:border-wine transition-all flex flex-col"
              >
                <div className="aspect-[16/9] overflow-hidden bg-deep relative">
                  <SafeImage
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 w-9 h-9 rounded-xl bg-cream/95 border border-shell text-wine flex items-center justify-center shadow-sm">
                    <CategoryIcon name={cat.iconName} className="w-4 h-4" />
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif-editorial text-lg font-semibold text-ink group-hover:text-wine">
                        {cat.name}
                      </h3>
                      <span className="text-xs font-medium text-muted">
                        {
                          vendors.filter((v) =>
                            matchesDiscovery(v, { category: cat.slug }),
                          ).length
                        }{" "}
                        sample listings
                      </span>
                    </div>
                    <p className="text-xs text-soft mt-1.5 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-shell/60 flex items-center justify-between text-xs">
                    <span className="font-semibold text-wine">
                      {cat.slug === "celebrity-appearances"
                        ? "Quote by authorized agency"
                        : `Est. from ${formatINR(cat.startingFrom)}`}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-wine">
                      Open <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Optional Experiences */}
        <section className="rounded-3xl glass-panel p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-wine">
                <Sparkles className="w-3.5 h-3.5 text-marigold" />
                Add Experiences (Optional)
              </span>
              <h2 className="font-serif-editorial text-2xl font-semibold text-ink mt-1">
                Performers, Live Music & Content Creators
              </h2>
              <p className="text-xs text-soft mt-0.5">
                Select one or more experiences below to view matching Hyderabad
                providers together.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate(
                  selectedExp.length
                    ? `/explore?experiences=${selectedExp.join(",")}`
                    : "/explore?group=optional",
                )
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold shrink-0 cursor-pointer"
            >
              {selectedExp.length
                ? `View Providers (${selectedExp.length} Selected)`
                : "Browse All Experiences"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {optionals.map((exp) => {
              const active = selectedExp.includes(exp.slug);
              return (
                <div
                  key={exp.slug}
                  className={`rounded-2xl border overflow-hidden transition-all ${
                    active
                      ? "bg-berry/10 border-wine shadow-sm"
                      : "bg-white border-shell/75 hover:border-wine/60"
                  }`}
                >
                  {exp.image && (
                    <div className="aspect-[16/9] w-full overflow-hidden relative bg-deep">
                      <SafeImage
                        src={exp.image}
                        alt={exp.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2.5">
                      <div className="w-8 h-8 rounded-lg bg-shell/35 text-wine flex items-center justify-center border border-shell">
                        <CategoryIcon name={exp.iconName} className="w-4 h-4" />
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleExp(exp.slug)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border inline-flex items-center gap-1 cursor-pointer ${
                          active
                            ? "bg-berry text-cream border-wine"
                            : "bg-cream text-soft border-shell"
                        }`}
                      >
                        {active && <Check className="w-3 h-3" />}
                        {active ? "Selected" : "Select"}
                      </button>
                    </div>
                    <h3 className="text-sm font-semibold text-ink">
                      {exp.name}
                    </h3>
                    <p className="text-xs text-muted mt-1 line-clamp-2">
                      {exp.description}
                    </p>
                    <div className="mt-3 pt-2.5 border-t border-shell/50 flex items-center justify-between text-xs">
                      <span className="font-semibold text-wine">
                        From {formatINR(exp.startingFrom)}
                      </span>
                      <Link
                        to={`/explore?category=${exp.slug}`}
                        className="font-medium text-wine hover:underline inline-flex items-center gap-1"
                      >
                        View <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </PageTransition>
  );
};
