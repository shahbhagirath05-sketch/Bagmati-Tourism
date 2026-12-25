import Logo from "../ui/Logo";

export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#faf7f2] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <div className="mx-auto grid max-w-[1200px] overflow-hidden rounded-2xl border border-stone-200 bg-white lg:grid-cols-12">
        {/* Visual Editorial Side Panel */}
        <div className="relative hidden flex-col justify-between bg-stone-900 p-8 text-white lg:col-span-5 lg:flex">
          <img
            src="/images/bhaktapur-heritage.jpg"
            alt="Bhaktapur Pottery Square in warm sunlight"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="relative z-10 flex items-center gap-2.5">
            <Logo className="h-9 w-9" />
            <span className="text-lg font-bold tracking-tight text-white">
              VisitNepal <span className="text-amber-300">Bagmati</span>
            </span>
          </div>
          <div className="relative z-10 space-y-2 border-t border-white/25 pt-5">
            <p className="font-mono text-xs uppercase tracking-widest text-amber-200">
              Province No. 3 Dispatch
            </p>
            <p className="font-display text-2xl font-bold leading-snug">
              Cultural squares, Himalayan permits, and verified local guides.
            </p>
            <p className="text-xs text-stone-200">
              Traveler accounts require a clear profile photograph for guide
              check-ins and permit verification; administrator access handles
              optional avatars.
            </p>
          </div>
        </div>

        {/* Form Column */}
        <div className="p-6 sm:p-8 lg:col-span-7 lg:p-10">
          <div className="mb-4 flex items-center gap-2.5 lg:hidden">
            <Logo className="h-8 w-8" />
            <span className="text-base font-bold text-brand-700">
              VisitNepal <span className="text-stone-900">Bagmati</span>
            </span>
          </div>
          <h1 className="font-display text-2xl font-bold text-stone-900 sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1 text-sm text-stone-600">{subtitle}</p>
          <div className="mt-6">{children}</div>
          {footer && (
            <p className="mt-6 text-center text-sm text-stone-600">{footer}</p>
          )}
        </div>
      </div>
    </div>
  );
}
