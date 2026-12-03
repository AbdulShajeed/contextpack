"use client";

import { useEffect, useState } from "react";
import { createLocalRepository } from "./repository";
import type { Project } from "./types";

export type ProjectState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "ready"; project: Project };

/** Loads a single project from browser storage once the component has mounted. */
export function useProject(id: string): ProjectState {
  const [state, setState] = useState<ProjectState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    createLocalRepository()
      .get(id)
      .then((project) => {
        if (cancelled) return;
        setState(project ? { status: "ready", project } : { status: "not-found" });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  return state;
}
