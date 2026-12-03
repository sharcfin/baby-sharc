import { SAMPLES } from "@/lib/samples";
import { useAppState } from "@/state/app-state";

/** Lets visitors flip between the built-in example companies. Shown only while no own data is loaded. */
export function SampleSwitcher() {
  const { sampleId, setSampleId } = useAppState();
  return (
    <div
      role="group"
      aria-label="Example company"
      className="inline-flex flex-wrap gap-1 self-start rounded-md border border-border p-1"
    >
      {SAMPLES.map((s) => (
        <button
          key={s.id}
          type="button"
          aria-pressed={sampleId === s.id}
          onClick={() => setSampleId(s.id)}
          className={`rounded px-3 py-1 text-sm font-medium ${sampleId === s.id ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"}`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
