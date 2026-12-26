import { MessageCircle, ArrowRight } from 'lucide-react';
import {
  BRAND_INFO,
  COMPANY_PROFILE_IMAGE,
  HERO_FEATURE_PHOTO,
  PRESS_GALLERY,
} from '../data/kromZurus';
import { buildWhatsAppUrl } from '../utils/kromZurusLogic';
import { PressPhoto } from './PressPhoto';

interface HeroAndShowcaseProps {
  onOrderClick: () => void;
}

export function HeroAndShowcase({ onOrderClick }: HeroAndShowcaseProps) {
  const quickWhatsAppUrl = buildWhatsAppUrl(
    `Hello ${BRAND_INFO.name}! I would like to inquire about your printing and branding services.`
  );

  return (
    <>
      {/* Hero Section: Official Company Profile flyer + Featured Photo & Actions */}
      <section id="top" className="pt-8 pb-12 lg:pt-10 lg:pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left column: Uploaded Company Profile flyer (replaces previous headline/paragraph) */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="bg-[#FFFDF0]">
                <PressPhoto
                  src={COMPANY_PROFILE_IMAGE.src}
                  alt={COMPANY_PROFILE_IMAGE.alt}
                  fallbackTitle={COMPANY_PROFILE_IMAGE.title}
                  className="w-full max-h-[760px] object-contain mx-auto block"
                />
              </div>
            </div>

            {/* Right column: Featured Apparel & Mug Showcase + CTAs + Highlights */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 h-[380px] sm:h-[480px] shadow-sm">
                <PressPhoto
                  src={HERO_FEATURE_PHOTO.src}
                  alt={HERO_FEATURE_PHOTO.title}
                  fallbackTitle={HERO_FEATURE_PHOTO.title}
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6 text-white">
                  <p className="text-xs font-semibold uppercase tracking-wider text-sky-300 mb-1">
                    {HERO_FEATURE_PHOTO.category}
                  </p>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold leading-snug mb-1.5">
                    {HERO_FEATURE_PHOTO.title}
                  </h1>
                  <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
                    {HERO_FEATURE_PHOTO.caption}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col gap-6">
                <div className="flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={onOrderClick}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-[#D92332] rounded-xl hover:bg-[#B81C29] transition-colors min-h-[46px] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92332]"
                  >
                    <span>Build Your Print Order</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <a
                    href={quickWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm sm:text-base font-semibold text-[#15803D] bg-[#ECFDF5] border border-emerald-200 rounded-xl hover:bg-emerald-100 transition-colors min-h-[46px] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>

                <div className="pt-5 border-t border-slate-100 grid grid-cols-3 gap-4">
                  <div>
                    <div className="font-display text-lg sm:text-2xl font-extrabold text-[#1F2933] tabular-nums whitespace-nowrap">
                      20+ Years
                    </div>
                    <div className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      Press Heritage
                    </div>
                  </div>
                  <div>
                    <div className="font-display text-lg sm:text-2xl font-extrabold text-[#1F2933] tabular-nums whitespace-nowrap">
                      15 Services
                    </div>
                    <div className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      Print to Merch
                    </div>
                  </div>
                  <div>
                    <div className="font-display text-lg sm:text-2xl font-extrabold text-[#1F2933] tabular-nums whitespace-nowrap">
                      2 Hubs
                    </div>
                    <div className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      Essipon &amp; SSNIT
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Real Press Work Gallery */}
      <section
        id="showcase"
        className="py-12 lg:py-16 border-t border-slate-200/80 bg-white"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0077A8] mb-2">
              Fresh Off Our Press
            </p>
            <h2 className="font-display headline-balance text-2xl sm:text-3xl font-extrabold text-[#1F2933] tracking-tight mb-2">
              Real Print &amp; Branding Work in Action
            </h2>
            <p className="text-base text-slate-600">
              Every sample below was produced by our team across large-format
              signage, custom giftware, and full-color book publishing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {PRESS_GALLERY.map((item, idx) => (
              <article
                key={item.id}
                className="group bg-[#FAFAFB] border border-slate-200 rounded-2xl overflow-hidden flex flex-col transition-shadow hover:shadow-md"
              >
                <div className="h-72 sm:h-80 w-full overflow-hidden bg-slate-100">
                  <PressPhoto
                    src={item.src}
                    alt={item.title}
                    fallbackTitle={item.title}
                    className="w-full h-full object-cover object-[center_28%] transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-2">
                      <span
                        className="font-bold tabular-nums"
                        style={{ color: item.accentHex }}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.category}</span>
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#1F2933] mb-1.5">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {item.caption}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
