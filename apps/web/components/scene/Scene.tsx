"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

import { cn } from "@workspace/ui/lib/utils";

import type { Beat, Scene } from "./engine";
import { FORMATIONS, type FormationId, type ProjectKind } from "./formations";
import { SceneStill } from "./SceneStill";
import { labelPositions } from "./stage";

/** `still` means the drawing stays: motion is off or 3D is not available. */
type Status = "loading" | "live" | "still";

type SceneControls = {
  status: Status;
  addBeat: (beat: Beat) => () => void;
  setProject: (kind: ProjectKind) => void;
  setLabels: (labels: HTMLElement[]) => void;
};

const SceneContext = createContext<SceneControls>({
  status: "still",
  addBeat: () => () => undefined,
  setProject: () => undefined,
  setLabels: () => undefined,
});

export const useScene = () => useContext(SceneContext);

/** Follows the system setting, also when someone changes it mid-visit. */
function useMotionAllowed() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    const update = () => setAllowed(!query.matches && !connection?.saveData);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return allowed;
}

/** Runs once the page has settled, so the scene never delays the text. */
function whenIdle(run: () => void) {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(run, { timeout: 1500 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(run, 300);
  return () => window.clearTimeout(id);
}

/** Owns the canvas behind the page and passes stages on to the engine. */
export function SceneProvider({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const beats = useRef(new Set<Beat>());
  const labels = useRef<HTMLElement[]>([]);
  const project = useRef<ProjectKind>("screenshots");
  const [status, setStatus] = useState<Status>("loading");
  const allowed = useMotionAllowed();

  useEffect(() => {
    if (allowed === null) return;
    if (!allowed) {
      setStatus("still");
      return;
    }
    let cancelled = false;
    const stop = () => {
      scene.current?.destroy();
      scene.current = null;
    };
    const fail = () => {
      stop();
      setStatus("still");
    };
    const cancelIdle = whenIdle(async () => {
      try {
        const { startScene } = await import("./engine");
        if (cancelled || !host.current) return;
        const canvas = document.createElement("canvas");
        canvas.className = "block size-full";
        host.current.append(canvas);
        scene.current = startScene(canvas, {
          onReady: () => setStatus("live"),
          onFail: fail,
        });
        if (!scene.current) {
          canvas.remove();
          setStatus("still");
          return;
        }
        scene.current.setLabels(labels.current);
        scene.current.setProject(project.current);
        scene.current.setBeats([...beats.current]);
      } catch (error) {
        console.error("[scene] Showing the still image instead", error);
        fail();
      }
    });
    return () => {
      cancelled = true;
      cancelIdle();
      stop();
    };
  }, [allowed]);

  const addBeat = useCallback((beat: Beat) => {
    beats.current.add(beat);
    scene.current?.setBeats([...beats.current]);
    return () => {
      beats.current.delete(beat);
      scene.current?.setBeats([...beats.current]);
    };
  }, []);
  const setProject = useCallback((kind: ProjectKind) => {
    project.current = kind;
    scene.current?.setProject(kind);
  }, []);
  const setLabels = useCallback((next: HTMLElement[]) => {
    labels.current = next;
    scene.current?.setLabels(next);
  }, []);

  const controls = useMemo(
    () => ({ status, addBeat, setProject, setLabels }),
    [status, addBeat, setProject, setLabels],
  );

  return (
    <SceneContext.Provider value={controls}>
      <div
        ref={host}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-lvh"
      />
      {children}
    </SceneContext.Provider>
  );
}

/**
 * A place on the page where a formation appears. Give it a size with CSS; the
 * engine fits the formation inside. Everything here is decoration, so say the
 * same thing in text next to it.
 */
export function SceneStage({
  formation,
  trigger,
  firstView = false,
  labels: names = [],
  progress,
  className,
}: {
  formation: FormationId;
  /** The section that brings the formation in; the stage itself if left out. */
  trigger?: RefObject<HTMLElement | null>;
  /** Draws the still image on the server, for the stage people see first. */
  firstView?: boolean;
  /** One label per glass plate, top to bottom. */
  labels?: string[];
  progress?: number;
  className?: string;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const labelList = useRef<HTMLUListElement>(null);
  const { status, addBeat, setLabels } = useScene();

  useEffect(
    () =>
      addBeat({
        formation,
        stage: stage.current,
        trigger: trigger?.current ?? stage.current,
      }),
    [addBeat, formation, trigger],
  );

  const labelText = names.join("|");
  useEffect(() => {
    if (!labelList.current) return;
    setLabels(Array.from(labelList.current.children) as HTMLElement[]);
  }, [labelText, setLabels]);

  const [width, height] = FORMATIONS[formation].size;
  const showStill = status === "still" || (firstView && status === "loading");

  return (
    <div
      ref={stage}
      aria-hidden="true"
      className={cn("relative [container-type:size]", className)}
      style={names.length ? { aspectRatio: `${width} / ${height}` } : undefined}
    >
      {showStill || firstView ? (
        <SceneStill
          formation={formation}
          plates={names.length}
          progress={progress}
          className={cn(
            "absolute inset-0 size-full transition-opacity duration-700",
            !showStill && "opacity-0",
          )}
        />
      ) : null}
      {names.length ? (
        <ul ref={labelList}>
          {labelPositions(names.length).map(({ left, top }, index) => (
            <li
              key={names[index]}
              suppressHydrationWarning
              className="absolute left-0 top-0 will-change-transform"
              style={{
                transform: `translate(${(left * 100).toFixed(2)}cqw, ${(top * 100).toFixed(2)}cqh)`,
              }}
            >
              <span className="flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-foreground sm:gap-2">
                <span className="h-px w-3 bg-foreground/50 sm:w-5" />
                {names[index]}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
