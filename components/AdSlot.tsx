type AdSlotProps = {
  compact?: boolean;
};

export function AdSlot({ compact = false }: AdSlotProps) {
  return (
    <div
      aria-label="広告スペース"
      className={`flex w-full items-center justify-center rounded-md border border-dashed border-slate-300 bg-white text-sm text-slate-500 ${
        compact ? "min-h-20" : "min-h-28"
      }`}
    >
      広告スペース
    </div>
  );
}
