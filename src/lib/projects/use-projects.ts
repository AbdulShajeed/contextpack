"use client";

import { useCallback, useEffect, useState } from "react";
import { createLocalRepository } from "./repository";
import type { Project } from "./types";

export type ProjectsState =
  | { status: "loading" }
  | { status: "ready"; projects: Project[] };

/** Loads all projects from browser storage once the component has mounted. */
export function useProjects(): ProjectsState & { reload: () => void } {
  const [state, setState] = useState<ProjectsState>({ status: "loading" });
  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    let cancelled = false;
    createLocalRepository()
      .list()
      .then((projects) => {
        if (!cancelled) setState({ status: "ready", projects });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "ready", projects: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [requestId]);

  const reload = useCallback(() => {
    setState({ status: "loading" });
    setRequestId((id) => id + 1);
  }, []);

  return { ...state, reload };
}
