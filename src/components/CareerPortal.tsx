import { useRef, useState } from 'react';
import { Download, Eraser, MessageCircle } from 'lucide-react';
import { BRAND_INFO, JOB_ROLES } from '../data/kromZurus';
import {
  buildWhatsAppUrl,
  formatJobApplicationWhatsApp,
  formatReadableDate,
  resolveEffectiveRole,
  validateJobApplication,
} from '../utils/kromZurusLogic';
import { downloadApplicationPdf } from '../utils/pdfLetter';

export function CareerPortal() {
  const todayIso = new Date().toISOString().slice(0, 10);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedRole, setSelectedRole] = useState(JOB_ROLES[0]);
  const [customRole, setCustomRole] = useState('');
  const [skills, setSkills] = useState('');
  const [date, setDate] = useState(todayIso);
  const [signatureMode, setSignatureMode] = useState<'draw' | 'type'>('draw');
  const [typedSignature, setTypedSignature] = useState('');
  const [drawnSignatureDataUrl, setDrawnSignatureDataUrl] = useState<string | null>(
    null
  );
  const [pdfFeedback, setPdfFeedback] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const getPointerPos = (
    e: React.PointerEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement
  ) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPointerPos(e, canvas);
    ctx.strokeStyle = '#1F2933';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    isDrawingRef.current = true;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getPointerPos(e, canvas);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas) {
      setDrawnSignatureDataUrl(canvas.toDataURL('image/png'));
    }
  };

  const handleClearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setDrawnSignatureDataUrl(null);
  };

  const appInput = {
    fullName,
    phone,
    email,
    selectedRole,
    customRole,
    skills,
    date,
  };

  const validation = validateJobApplication(appInput);
  const effectiveRole = resolveEffectiveRole(selectedRole, customRole);
  const effectiveTypedSig = typedSignature.trim() || fullName.trim();

  const signatureNote =
    signatureMode === 'draw' && drawnSignatureDataUrl
      ? 'Signed electronically (drawn signature on attached PDF letter).'
      : signatureMode === 'type' && effectiveTypedSig
        ? `Signed electronically by ${effectiveTypedSig}.`
        : 'Signature pending.';

  const whatsappUrl = buildWhatsAppUrl(
    formatJobApplicationWhatsApp(appInput, signatureNote)
  );

  const handleDownloadPdf = () => {
    if (!validation.valid) return;
    downloadApplicationPdf({
      fullName,
      phone,
      email,
      role: effectiveRole,
      skills,
      date,
      signatureMode,
      typedSignature: effectiveTypedSig,
      drawnSignatureDataUrl,
    });
    setPdfFeedback('Application letter PDF downloaded.');
    setTimeout(() => setPdfFeedback(null), 3000);
  };

  return (
    <section
      id="careers"
      className="scroll-mt-20 py-14 lg:py-20 border-t border-slate-200/80 bg-[#FAFAFB]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0077A8] mb-2">
            Careers at {BRAND_INFO.name}
          </p>
          <h2 className="font-display headline-balance text-2xl sm:text-3xl font-extrabold text-[#1F2933] tracking-tight mb-2">
            Apply for a Role &amp; Generate Your Signed Letter
          </h2>
          <p className="text-base text-slate-600">
            Complete your details, sign by hand or typing, download a formal PDF
            letter, and send your application via WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Application Inputs + Signature */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
            <div>
              <label
                htmlFor="job-full-name"
                className="block text-sm font-semibold text-[#1F2933] mb-1.5"
              >
                Full Name <span className="text-[#D92332]">*</span>
              </label>
              <input
                id="job-full-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Kwame Mensah"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-[#1F2933] focus:outline-none focus:ring-2 focus:ring-[#D92332]/30 focus:border-[#D92332] min-h-[44px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="job-phone"
                  className="block text-sm font-semibold text-[#1F2933] mb-1.5"
                >
                  Phone / WhatsApp
                </label>
                <input
                  id="job-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 024 123 4567"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-[#1F2933] focus:outline-none focus:ring-2 focus:ring-[#D92332]/30 focus:border-[#D92332] min-h-[44px]"
                />
              </div>
              <div>
                <label
                  htmlFor="job-email"
                  className="block text-sm font-semibold text-[#1F2933] mb-1.5"
                >
                  Email Address (Optional)
                </label>
                <input
                  id="job-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. kwame@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-[#1F2933] focus:outline-none focus:ring-2 focus:ring-[#D92332]/30 focus:border-[#D92332] min-h-[44px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="job-role"
                  className="block text-sm font-semibold text-[#1F2933] mb-1.5"
                >
                  Role Applying For <span className="text-[#D92332]">*</span>
                </label>
                <select
                  id="job-role"
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-[#1F2933] focus:outline-none focus:ring-2 focus:ring-[#D92332]/30 focus:border-[#D92332] min-h-[44px]"
                >
                  {JOB_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="job-date"
                  className="block text-sm font-semibold text-[#1F2933] mb-1.5"
                >
                  Application Date
                </label>
                <input
                  id="job-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-[#1F2933] focus:outline-none focus:ring-2 focus:ring-[#D92332]/30 focus:border-[#D92332] min-h-[44px]"
                />
              </div>
            </div>

            {selectedRole === 'Other' && (
              <div>
                <label
                  htmlFor="job-custom-role"
                  className="block text-sm font-semibold text-[#1F2933] mb-1.5"
                >
                  Specify Role <span className="text-[#D92332]">*</span>
                </label>
                <input
                  id="job-custom-role"
                  type="text"
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  placeholder="Enter the position you are applying for"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-[#1F2933] focus:outline-none focus:ring-2 focus:ring-[#D92332]/30 focus:border-[#D92332] min-h-[44px]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="job-skills"
                className="block text-sm font-semibold text-[#1F2933] mb-1.5"
              >
                Key Skills &amp; Experience <span className="text-[#D92332]">*</span>
              </label>
              <textarea
                id="job-skills"
                rows={4}
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="Share your printing, graphic design, book binding, press operation, or sales experience..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-[#1F2933] focus:outline-none focus:ring-2 focus:ring-[#D92332]/30 focus:border-[#D92332]"
              />
            </div>

            {/* Dual-Mode Electronic Signature */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <span className="text-sm font-semibold text-[#1F2933]">
                  Electronic Signature
                </span>
                <div
                  role="group"
                  aria-label="Signature mode"
                  className="inline-flex p-1 bg-slate-100 rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => setSignatureMode('draw')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      signatureMode === 'draw'
                        ? 'bg-white text-[#1F2933] shadow-sm'
                        : 'text-slate-600 hover:text-[#1F2933]'
                    }`}
                  >
                    Draw Signature
                  </button>
                  <button
                    type="button"
                    onClick={() => setSignatureMode('type')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      signatureMode === 'type'
                        ? 'bg-white text-[#1F2933] shadow-sm'
                        : 'text-slate-600 hover:text-[#1F2933]'
                    }`}
                  >
                    Type Signature
                  </button>
                </div>
              </div>

              {signatureMode === 'draw' ? (
                <div>
                  <div className="relative bg-white border border-slate-300 rounded-xl overflow-hidden">
                    <canvas
                      ref={canvasRef}
                      data-testid="signature-canvas"
                      width={520}
                      height={150}
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onPointerLeave={handlePointerUp}
                      className="w-full h-36 touch-none cursor-crosshair block bg-white"
                    />
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-slate-500">
                      {drawnSignatureDataUrl
                        ? 'Signature captured.'
                        : 'Draw inside the box above with mouse or touch.'}
                    </span>
                    <button
                      type="button"
                      onClick={handleClearCanvas}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#D92332] cursor-pointer py-1"
                    >
                      <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <label htmlFor="job-typed-sig" className="sr-only">
                    Type your signature
                  </label>
                  <input
                    id="job-typed-sig"
                    type="text"
                    value={typedSignature}
                    onChange={(e) => setTypedSignature(e.target.value)}
                    placeholder={fullName.trim() || 'Type your signature'}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-[#1F2933] focus:outline-none focus:ring-2 focus:ring-[#D92332]/30 focus:border-[#D92332] min-h-[44px]"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Live Formal Application Letter Preview */}
          <div className="lg:col-span-6 space-y-5">
            <article
              data-testid="application-letter-preview"
              className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm text-sm leading-relaxed text-[#1F2933]"
            >
              <div className="pb-4 mb-5 border-b border-slate-200">
                <div className="font-display text-lg font-bold text-[#1F2933]">
                  {fullName.trim() || 'Applicant Name'}
                </div>
                {(phone.trim() || email.trim()) && (
                  <div className="text-xs text-slate-500 mt-1">
                    {[
                      phone.trim() ? `Tel / WhatsApp: ${phone.trim()}` : '',
                      email.trim() ? `Email: ${email.trim()}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                )}
                <div className="text-xs text-slate-500 mt-0.5">
                  Date: {formatReadableDate(date)}
                </div>
              </div>

              <div className="mb-5 text-slate-700">
                <div className="font-semibold text-[#1F2933]">The Manager,</div>
                <div>{BRAND_INFO.name},</div>
                <div>{BRAND_INFO.postalAddress}</div>
                <div className="text-xs text-slate-500">
                  (Office: {BRAND_INFO.townOfficeAddress})
                </div>
              </div>

              <p className="mb-3">Dear Sir/Madam,</p>
              <p className="font-bold text-[#D92332] uppercase mb-3">
                APPLICATION FOR THE POSITION OF {effectiveRole || '[ROLE]'}
              </p>
              <p className="mb-3 text-slate-700">
                I am writing to express my strong interest in applying for the
                position of{' '}
                <strong className="text-[#1F2933]">
                  {effectiveRole || 'this role'}
                </strong>{' '}
                at {BRAND_INFO.name}. Having admired your reputation for fast,
                neat, and affordable printing, publishing, and branding
                solutions across Sekondi-Takoradi since 2004, I would be honored
                to contribute my dedication and craftsmanship to your team.
              </p>

              <div className="mb-3">
                <div className="font-semibold text-[#1F2933] mb-1">
                  Key Skills &amp; Experience:
                </div>
                <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5 text-slate-700 whitespace-pre-wrap">
                  {skills.trim() ||
                    'Your skills and experience summary will appear here.'}
                </div>
              </div>

              <p className="mb-5 text-slate-700">
                I am reliable, detail-oriented, and eager to uphold{' '}
                {BRAND_INFO.name}&rsquo;s high standards of quality and customer
                satisfaction. Thank you for considering my application.
              </p>

              <div className="pt-2">
                <p className="mb-2">Yours faithfully,</p>
                {signatureMode === 'draw' && drawnSignatureDataUrl ? (
                  <img
                    src={drawnSignatureDataUrl}
                    alt="Drawn applicant signature"
                    className="h-14 object-contain mb-2"
                  />
                ) : signatureMode === 'type' && effectiveTypedSig ? (
                  <div className="font-signature text-3xl text-[#1F2933] my-1">
                    {effectiveTypedSig}
                  </div>
                ) : (
                  <div className="h-8 text-xs italic text-slate-400 flex items-center">
                    Signature preview
                  </div>
                )}
                <div className="w-48 border-t border-slate-400 pt-1 font-semibold">
                  {fullName.trim() || 'Applicant Name'}
                </div>
              </div>
            </article>

            {!validation.valid ? (
              <div
                role="status"
                className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900"
              >
                <span className="font-semibold">Complete required fields:</span>{' '}
                {validation.missingFields.join(', ')}.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#1F2933] bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors min-h-[46px] cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Download Letter as PDF</span>
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-xl transition-colors min-h-[46px]"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Send Application on WhatsApp</span>
                </a>
              </div>
            )}

            {pdfFeedback && (
              <p
                role="status"
                className="text-xs font-semibold text-emerald-700"
              >
                {pdfFeedback}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
