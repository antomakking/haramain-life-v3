interface TimelineStepCardProps {
  step: number;
  durationLabel: string;
  title?: string;
  desc?: string;
  from: string;
  to: string;
}

/** Satu etape pada timeline manasik (nomor, durasi, judul, rentang jam). */
export function TimelineStepCard({ step, durationLabel, title, desc, from, to }: TimelineStepCardProps) {
  return (
    <div className="p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#E5DAC8] flex flex-col justify-between relative group hover:border-[#244C3B] transition-all">
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="w-6 h-6 rounded-full bg-[#244C3B] text-white flex items-center justify-center font-bold text-xs">
            {step}
          </span>
          <span className="text-[11px] font-mono font-bold text-[#244C3B]">{durationLabel}</span>
        </div>
        <h5 className="font-extrabold text-[#1C2D24] text-xs">{title}</h5>
        <p className="text-[10px] text-[#2E4338] mt-1 leading-relaxed">{desc}</p>
      </div>
      <div className="mt-3 pt-2 border-t border-[#E5DAC8] text-[10px] font-mono text-[#C5A059] font-bold">
        {from} - {to}
      </div>
    </div>
  );
}
