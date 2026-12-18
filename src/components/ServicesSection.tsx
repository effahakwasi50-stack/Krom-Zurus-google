import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { SERVICE_CATEGORIES } from '../data/kromZurus';
import { filterServiceCategories } from '../utils/kromZurusLogic';

interface ServicesSectionProps {
  selectedServices: string[];
  onToggleService: (serviceName: string) => void;
  onJumpToOrder: () => void;
}

export function ServicesSection({
  selectedServices,
  onToggleService,
  onJumpToOrder,
}: ServicesSectionProps) {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const visibleCategories = filterServiceCategories(
    SERVICE_CATEGORIES,
    activeFilter
  );

  return (
    <section
      id="services"
      className="scroll-mt-20 py-14 lg:py-20 border-t border-slate-200/80 bg-[#FAFAFB]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D92332] mb-2">
              Capabilities &amp; Finishing
            </p>
            <h2 className="font-display headline-balance text-2xl sm:text-3xl font-extrabold text-[#1F2933] tracking-tight mb-2">
              15 Specialized Print, Event &amp; Branding Services
            </h2>
            <p className="text-base text-slate-600">
              Filter by department or click any service below to add it directly
              to your WhatsApp order.
            </p>
          </div>

          {/* Interactive category filter controls */}
          <div
            role="group"
            aria-label="Filter services by category"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-xl"
          >
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                activeFilter === 'all'
                  ? 'bg-[#1F2933] text-white'
                  : 'text-slate-600 hover:text-[#1F2933] hover:bg-slate-50'
              }`}
            >
              All Categories
            </button>
            {SERVICE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveFilter(cat.id)}
                className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                  activeFilter === cat.id
                    ? 'bg-[#D92332] text-white'
                    : 'text-slate-600 hover:text-[#1F2933] hover:bg-slate-50'
                }`}
              >
                {cat.category}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleCategories.map((group) => (
            <div
              key={group.id}
              className="rounded-2xl border border-slate-200 p-6 flex flex-col justify-between"
              style={{ backgroundColor: group.surfaceTint }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className="text-xs font-bold tabular-nums tracking-wider"
                    style={{ color: group.accentHex }}
                  >
                    {group.index}. {group.category.toUpperCase()}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#1F2933] mb-2">
                  {group.category}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">
                  {group.summary}
                </p>

                <ul className="space-y-2.5">
                  {group.services.map((service) => {
                    const isSelected = selectedServices.includes(service);
                    return (
                      <li key={service}>
                        <button
                          type="button"
                          onClick={() => onToggleService(service)}
                          aria-pressed={isSelected}
                          className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left text-sm font-medium transition-colors cursor-pointer min-h-[42px] ${
                            isSelected
                              ? 'bg-[#1F2933] text-white border-[#1F2933]'
                              : 'bg-white text-[#1F2933] border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <span>{service}</span>
                          {isSelected ? (
                            <Check
                              className="w-4 h-4 text-emerald-400 shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <Plus
                              className="w-4 h-4 text-slate-400 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {selectedServices.length > 0 && (
          <div className="mt-8 bg-white border border-slate-200 rounded-2xl px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm font-medium text-[#1F2933]">
              <strong className="tabular-nums">{selectedServices.length}</strong>{' '}
              {selectedServices.length === 1 ? 'service' : 'services'} queued for
              your quote request.
            </p>
            <button
              type="button"
              onClick={onJumpToOrder}
              className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#D92332] rounded-xl hover:bg-[#B81C29] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
            >
              Proceed to Order Summary
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
