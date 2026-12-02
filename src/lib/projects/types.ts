/** A decision that was made on a project, with the reason behind it. */
export type Decision = {
  id: string;
  text: string;
  createdAt: string;
};

/** A free-form working note attached to a project. */
export type Note = {
  id: string;
  text: string;
  createdAt: string;
};

export type Project = {
  id: string;
  title: string;
  /** What the project is and what "done" looks like. */
  brief: string;
  /** Standing rules the AI should follow in every chat. */
  instructions: string;
  decisions: Decision[];
  notes: Note[];
  createdAt: string;
  updatedAt: string;
};

/** The fields a user provides when creating a project. */
export type NewProject = {
  title: string;
  brief: string;
};

/** The fields of a project that can be changed after creation. */
export type ProjectPatch = Partial<
  Pick<Project, "title" | "brief" | "instructions" | "decisions" | "notes">
>;
