import { MapPin, Mail, MessageCircle, Phone } from 'lucide-react';
import { BRAND_INFO } from '../data/kromZurus';
import { buildWhatsAppUrl } from '../utils/kromZurusLogic';

interface LocationsFooterProps {
  mode?: 'both' | 'locations' | 'footer';
}

export function LocationsFooter({ mode = 'both' }: LocationsFooterProps) {
  const directWhatsAppUrl = buildWhatsAppUrl(
    `Hello ${BRAND_INFO.name}! I visited your website and would like to speak with your team.`
  );

  const showLocations = mode === 'both' || mode === 'locations';
  const showFooter = mode === 'both' || mode === 'footer';

  return (
    <>
      {showLocations && (
        <section className="py-14 lg:py-16 border-t border-slate-200/80 bg-[#FAFAFB]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D92332] mb-2">
                Sekondi-Takoradi Locations
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F2933] tracking-tight">
                Visit Our Factory or Town Office
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-[#F2FAFE] border border-slate-200 rounded-2xl p-6">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0077A8] mb-2">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  <span>Factory &amp; Mailing Address</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#1F2933] mb-2">
                  Essipon Production Press
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  <strong>Physical Address:</strong> {BRAND_INFO.factoryAddress}
                  <br />
                  <strong>Postal Address:</strong> {BRAND_INFO.postalAddress}
                </p>
              </div>

              <div className="bg-[#FDF4F9] border border-slate-200 rounded-2xl p-6">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#BE185D] mb-2">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  <span>Town Office</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#1F2933] mb-2">
                  Walk-In Consultations &amp; Pickups
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  <strong>Office Location:</strong> {BRAND_INFO.townOfficeAddress}
                  <br />
                  <strong>Region:</strong> Sekondi-Takoradi, Western Region, Ghana
                </p>
              </div>
            </div>

            <div className="bg-[#ECFDF5] border border-emerald-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#15803D]">
                  Direct Print &amp; Branding Desk
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm sm:text-base text-[#1F2933] font-medium">
                  <span className="inline-flex items-center gap-2">
                    <Phone className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                    <span className="tabular-nums">
                      {BRAND_INFO.primaryPhoneLocal} ({BRAND_INFO.primaryPhoneIntl})
                    </span>
                  </span>
                  <span className="tabular-nums text-slate-600">
                    {BRAND_INFO.secondaryPhoneLocal} ({BRAND_INFO.secondaryPhoneIntl})
                  </span>
                </div>
                <div className="inline-flex items-center gap-2 text-sm text-slate-700">
                  <Mail className="w-4 h-4 text-[#D92332]" aria-hidden="true" />
                  <a
                    href={`mailto:${BRAND_INFO.email}`}
                    className="font-semibold text-[#D92332] hover:underline"
                  >
                    {BRAND_INFO.email}
                  </a>
                </div>
              </div>

              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-xl transition-colors whitespace-nowrap shrink-0 min-h-[48px]"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <span>Chat with Us on WhatsApp</span>
              </a>
            </div>
          </div>
        </section>
      )}

      {showFooter && (
        <footer className="border-t border-slate-200 bg-white py-7">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-slate-500">
            <p>© 2026 {BRAND_INFO.name} · Takoradi, Ghana</p>
            <p>{BRAND_INFO.tagline}</p>
          </div>
        </footer>
      )}
    </>
  );
}
