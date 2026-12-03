import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { stageForArr } from "@/lib/benchmarks";
import { SHOW_BENCHMARKS } from "@/lib/config";
import { endingArr } from "@/lib/metrics";
import { DEFAULT_SAMPLE, getSample, isSampleId, type SampleId } from "@/lib/samples";
import { buildReport, type Report } from "@/lib/report";
import type { ContactPromptKind } from "@/lib/positioning";
import type { Dataset, MonthInput, StageId } from "@/lib/types";

const KEY_DATA = "saic:data:v1";
const KEY_STAGE = "saic:stage:v1";
const KEY_THEME = "saic:theme:v1";
const KEY_SAMPLE = "saic:sample:v1";

interface AppState {
  dataset: Dataset;
  isSample: boolean;
  sampleId: SampleId;
  setSampleId: (id: SampleId) => void;
  endIndex: number;
  setEndIndex: (i: number) => void;
  stage: StageId;
  setStage: (s: StageId) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  report: Report;
  /** Replaces the user's data (switches off the sample). */
  setUserData: (ds: Dataset) => void;
  updateRows: (fn: (rows: MonthInput[]) => MonthInput[]) => void;
  setCompanyName: (name: string) => void;
  resetToSample: () => void;
  hasShownSharcPrompt: (kind: ContactPromptKind) => boolean;
  markSharcPromptShown: (kind: ContactPromptKind) => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [userData, setUserDataState] = useState<Dataset | null>(null);
  const [endChoice, setEndChoice] = useState<number | null>(null);
  const [stageChoice, setStageChoice] = useState<StageId | null>(null);
  const [sampleId, setSampleState] = useState<SampleId>(DEFAULT_SAMPLE);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const shownSharcPrompts = useRef<Set<ContactPromptKind>>(new Set());

  // Browser storage is read after hydration so server and first client render match.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY_DATA);
      if (raw) {
        const parsed = JSON.parse(raw) as Dataset;
        if (Array.isArray(parsed.rows) && parsed.rows.length > 0) setUserDataState(parsed);
      }
      const sm = localStorage.getItem(KEY_SAMPLE);
      if (isSampleId(sm)) setSampleState(sm);
      const st = localStorage.getItem(KEY_STAGE);
      if (st) setStageChoice(st as StageId);
      const th = localStorage.getItem(KEY_THEME);
      if (th === "dark" || th === "light") setTheme(th);
      else if (window.matchMedia("(prefers-color-scheme: dark)").matches) setTheme("dark");
    } catch {
      // Corrupt storage: fall back to the sample.
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const SAMPLE = getSample(sampleId).dataset;
  const dataset = userData ?? SAMPLE;
  const last = dataset.rows.length - 1;
  const endIndex = endChoice !== null && endChoice <= last ? endChoice : last;
  const stage = stageChoice ?? stageForArr(endingArr(dataset.rows, endIndex));

  const persist = (ds: Dataset | null) => {
    try {
      if (ds) localStorage.setItem(KEY_DATA, JSON.stringify(ds));
      else localStorage.removeItem(KEY_DATA);
    } catch {
      // Storage full or blocked: keep working in memory.
    }
  };

  const setUserData = useCallback((ds: Dataset) => {
    setUserDataState(ds);
    setEndChoice(null);
    persist(ds);
  }, []);
  const updateRows = useCallback(
    (fn: (rows: MonthInput[]) => MonthInput[]) => {
      setUserDataState((prev) => {
        const base = prev ?? {
          companyName: "Your company",
          rows: SAMPLE.rows.map((r) => ({ ...r })),
        };
        const next = { ...base, rows: fn(base.rows) };
        persist(next);
        return next;
      });
    },
    [SAMPLE],
  );
  const setCompanyName = useCallback(
    (name: string) => {
      setUserDataState((prev) => {
        const base = prev ?? { companyName: name, rows: SAMPLE.rows.map((r) => ({ ...r })) };
        const next = { ...base, companyName: name };
        persist(next);
        return next;
      });
    },
    [SAMPLE],
  );
  const resetToSample = useCallback(() => {
    setUserDataState(null);
    setEndChoice(null);
    persist(null);
  }, []);
  const setSampleId = useCallback((id: SampleId) => {
    setSampleState(id);
    setEndChoice(null);
    try {
      localStorage.setItem(KEY_SAMPLE, id);
    } catch {
      /* ignore */
    }
  }, []);
  const setStage = useCallback((s: StageId) => {
    setStageChoice(s);
    try {
      localStorage.setItem(KEY_STAGE, s);
    } catch {
      /* ignore */
    }
  }, []);
  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const n = t === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(KEY_THEME, n);
      } catch {
        /* ignore */
      }
      return n;
    });
  }, []);

  const hasShownSharcPrompt = useCallback(
    (kind: ContactPromptKind) => shownSharcPrompts.current.has(kind),
    [],
  );
  const markSharcPromptShown = useCallback(
    (kind: ContactPromptKind) => shownSharcPrompts.current.add(kind),
    [],
  );

  const report = useMemo(
    () => buildReport(dataset, endIndex, stage, SHOW_BENCHMARKS),
    [dataset, endIndex, stage],
  );

  const value: AppState = {
    dataset,
    isSample: userData === null,
    sampleId,
    setSampleId,
    endIndex,
    setEndIndex: setEndChoice,
    stage,
    setStage,
    theme,
    toggleTheme,
    report,
    setUserData,
    updateRows,
    setCompanyName,
    resetToSample,
    hasShownSharcPrompt,
    markSharcPromptShown,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAppState must be used inside AppStateProvider");
  return v;
}
