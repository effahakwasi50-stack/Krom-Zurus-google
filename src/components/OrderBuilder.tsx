import { useState } from 'react';
import { Check, Copy, MessageCircle, Trash2 } from 'lucide-react';
import { BRAND_INFO, SERVICE_CATEGORIES } from '../data/kromZurus';
import {
  buildWhatsAppUrl,
  formatOrderMessage,
  validateOrderForm,
} from '../utils/kromZurusLogic';

interface OrderBuilderProps {
  selectedServices: string[];
  onToggleService: (serviceName: string) => void;
  onClearServices: () => void;
}

export function OrderBuilder({
  selectedServices,
  onToggleService,
  onClearServices,
}: OrderBuilderProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [quantity, setQuantity] = useState('');
  const [deadline, setDeadline] = useState('');
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);

  const formInput = {
    customerName,
    phone,
    selectedServices,
    quantity,
    deadline,
    notes,
  };

  const validation = validateOrderForm(formInput);
  const formattedMessage = formatOrderMessage(formInput);
  const whatsappUrl = buildWhatsAppUrl(formattedMessage);

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="order"
      className="scroll-mt-20 py-14 lg:py-20 border-t border-slate-200/80 bg-white"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D92332] mb-2">
            Direct WhatsApp Ordering
          </p>
          <h2 className="font-display headline-balance text-2xl sm:text-3xl font-extrabold text-[#1F2933] tracking-tight mb-2">
            Place a Print or Branding Order
          </h2>
          <p className="text-base text-slate-600">
            Enter your name, select one or more services, and launch a structured
            WhatsApp request straight to {BRAND_INFO.primaryPhoneLocal}.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Controls */}
          <div className="lg:col-span-7 bg-[#FAFAFB] border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="order-customer-name"
                  className="block text-sm font-semibold text-[#1F2933] mb-1.5"
                >
                  Customer Name <span className="text-[#D92332]">*</span>
                </label>
                <input
                  id="order-customer-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your full name or business"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-[#1F2933] focus:outline-none focus:ring-2 focus:ring-[#D92332]/30 focus:border-[#D92332] min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="order-phone"
                  className="block text-sm font-semibold text-[#1F2933] mb-1.5"
                >
                  Phone Number (Optional)
                </label>
                <input
                  id="order-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 024 000 0000"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-[#1F2933] focus:outline-none focus:ring-2 focus:ring-[#D92332]/30 focus:border-[#D92332] min-h-[44px]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="block text-sm font-semibold text-[#1F2933]">
                  Select Services <span className="text-[#D92332]">*</span>
                </span>
                {selectedServices.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearServices}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#D92332] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Clear ({selectedServices.length})</span>
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {SERVICE_CATEGORIES.map((group) => (
                  <div key={group.id}>
                    <div className="text-xs font-semibold text-slate-500 mb-1.5">
                      {group.category}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {group.services.map((service) => {
                        const checked = selectedServices.includes(service);
                        return (
                          <button
                            key={service}
                            type="button"
                            onClick={() => onToggleService(service)}
                            aria-pressed={checked}
                            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors cursor-pointer min-h-[38px] ${
                              checked
                                ? 'bg-[#1F2933] text-white border-[#1F2933]'
                                : 'bg-white text-[#1F2933] border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            {checked ? `✓ ${service}` : service}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="order-quantity"
                  className="block text-sm font-semibold text-[#1F2933] mb-1.5"
                >
                  Quantity (Optional)
                </label>
                <input
                  id="order-quantity"
                  type="text"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="e.g. 500 flyers, 30 shirts"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-[#1F2933] focus:outline-none focus:ring-2 focus:ring-[#D92332]/30 focus:border-[#D92332] min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="order-deadline"
                  className="block text-sm font-semibold text-[#1F2933] mb-1.5"
                >
                  Expected Delivery / Deadline (Optional)
                </label>
                <input
                  id="order-deadline"
                  type="text"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  placeholder="e.g. Friday or 48 hours"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-[#1F2933] focus:outline-none focus:ring-2 focus:ring-[#D92332]/30 focus:border-[#D92332] min-h-[44px]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="order-notes"
                className="block text-sm font-semibold text-[#1F2933] mb-1.5"
              >
                Additional Specifications (Optional)
              </label>
              <textarea
                id="order-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Paper size, GSM, color requirements, garment sizes, or design notes..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-[#1F2933] focus:outline-none focus:ring-2 focus:ring-[#D92332]/30 focus:border-[#D92332]"
              />
            </div>
          </div>

          {/* Live Order Summary & WhatsApp Action */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="font-display text-lg font-bold text-[#1F2933]">
                Live Order Summary
              </h3>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer min-h-[34px]"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Text</span>
                  </>
                )}
              </button>
            </div>

            <pre
              data-testid="order-summary-preview"
              className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700 bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 mb-5"
            >
              {formattedMessage}
            </pre>

            {!validation.valid ? (
              <div
                role="status"
                className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900"
              >
                <span className="font-semibold">Required to send:</span>{' '}
                {validation.missingFields.join(' and ')}.
              </div>
            ) : (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-xl transition-colors min-h-[48px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <span>Send Order on WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
