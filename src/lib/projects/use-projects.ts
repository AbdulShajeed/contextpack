"use client";

import { useEffect, useState } from "react";
import { createLocalRepository } from "./repository";
import type { Project } from "./types";

export type ProjectsState =
  | { status: "loading" }
  | { status: "ready"; projects: Project[] };

/** Loads all projects from browser storage once the component has mounted. */
export function useProjects(): ProjectsState {
  const [state, setState] = useState<ProjectsState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    createLocalRepository()
      .list()
      .then((projects) => {
        if (!cancelled) setState({ status: "ready", projects });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
