export default function FeatureCard({ number, title, description }) {
  return (
    <div className="border-t-2 border-stone-900 bg-white/80 p-5 pt-4 ring-1 ring-stone-200">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-700">
          Section {String(number).padStart(2, "0")}
        </span>
      </div>
      <h3 className="font-display mt-3 text-xl font-bold text-stone-900">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-stone-600">
        {description}
      </p>
    </div>
  );
}
