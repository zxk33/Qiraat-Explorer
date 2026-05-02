"use client";

export default function KhalafColourLegend() {
  const items = [
    { label: "Differs from Ḥafṣ", className: "text-pink-600" },
    { label: "Idghām", className: "text-blue-700" },
    { label: "Imālah", className: "text-red-600" },
    { label: "Sakt", className: "text-cyan-600" },
    { label: "Ṣād with Zāy sound", className: "text-orange-500" },
  ];

  return (
    <div
      dir="ltr"
      className="flex flex-wrap gap-3 text-sm text-app-muted"
    >
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-2">
          <span
            aria-hidden
            className={`inline-block h-3 w-3 shrink-0 rounded-full ${item.className} bg-current`}
          />
          <span className="text-app-muted">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
