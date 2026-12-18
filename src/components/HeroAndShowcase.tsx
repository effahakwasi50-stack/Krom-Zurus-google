import { MessageCircle, ArrowRight } from 'lucide-react';
import {
  BRAND_INFO,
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
      {/* Hero Section */}
      <section id="top" className="pt-10 pb-14 lg:pt-14 lg:pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 flex flex-col justify-between shadow-sm">
              <div>
                <p className="text-xs font-semibold tracking-wider uppercase text-[#D92332] mb-3">
                  Sekondi-Takoradi, Ghana · Est. 2004
                </p>
                <h1 className="font-display headline-balance text-3xl sm:text-4xl lg:text-[3.1rem] font-extrabold tracking-tight text-[#1F2933] leading-[1.12] mb-5">
                  Fast, Neat &amp; Affordable Printing &amp; Design Since 2004.
                </h1>
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-8">
                  From high-volume book publishing and crisp offset runs at our
                  Essipon press to roll-up banners, branded T-shirts, and custom
                  souvenir mugs from our Takoradi town office,{' '}
                  <strong className="text-[#1F2933] font-semibold">
                    {BRAND_INFO.name}
                  </strong>{' '}
                  delivers dependable color accuracy on time.
                </p>

                <div className="flex flex-wrap items-center gap-4 mb-10">
                  <button
                    type="button"
                    onClick={onOrderClick}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-[#D92332] rounded-xl hover:bg-[#B81C29] transition-colors min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92332]"
                  >
                    <span>Build Your Print Order</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <a
                    href={quickWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm sm:text-base font-semibold text-[#15803D] bg-[#ECFDF5] border border-emerald-200 rounded-xl hover:bg-emerald-100 transition-colors min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 grid grid-cols-3 gap-3 sm:gap-4">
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

            <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 min-h-[340px] lg:min-h-full shadow-sm">
              <PressPhoto
                src={HERO_FEATURE_PHOTO.src}
                alt={HERO_FEATURE_PHOTO.title}
                fallbackTitle={HERO_FEATURE_PHOTO.title}
                className="w-full h-full object-cover lg:h-full"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6 text-white">
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-300 mb-1">
                  {HERO_FEATURE_PHOTO.category}
                </p>
                <h2 className="font-display text-xl font-bold leading-snug mb-1">
                  {HERO_FEATURE_PHOTO.title}
                </h2>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {HERO_FEATURE_PHOTO.caption}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Real Press Work Gallery */}
      <section id="showcase" className="scroll-mt-20 py-12 lg:py-16 border-t border-slate-200/80 bg-white">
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
