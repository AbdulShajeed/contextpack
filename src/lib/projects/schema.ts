import { z } from "zod";

export const TITLE_MAX_LENGTH = 80;
export const BRIEF_MAX_LENGTH = 2000;
export const INSTRUCTIONS_MAX_LENGTH = 4000;

const timestamp = z.string().min(1);

const entrySchema = z.object({
  id: z.string().min(1),
  text: z.string(),
  createdAt: timestamp,
});

const titleField = z
  .string()
  .trim()
  .min(1, "Give your project a title.")
  .max(TITLE_MAX_LENGTH, `Keep the title under ${TITLE_MAX_LENGTH} characters.`);

const briefField = z
  .string()
  .trim()
  .max(BRIEF_MAX_LENGTH, `Keep the brief under ${BRIEF_MAX_LENGTH} characters.`);

/** Validates user input when creating a project. Trims surrounding space. */
export const newProjectSchema = z.object({
  title: titleField,
  brief: briefField,
});

/**
 * Validates a partial update. Fields that are present follow the same rules as
 * when creating a project; fields that are left out are not touched.
 */
export const projectPatchSchema = z.object({
  title: titleField.optional(),
  brief: briefField.optional(),
  instructions: z
    .string()
    .max(
      INSTRUCTIONS_MAX_LENGTH,
      `Keep the instructions under ${INSTRUCTIONS_MAX_LENGTH} characters.`,
    )
    .optional(),
  decisions: z.array(entrySchema).optional(),
  notes: z.array(entrySchema).optional(),
});

/** Validates a stored project, used to ignore corrupt data in storage. */
export const projectSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  brief: z.string(),
  instructions: z.string(),
  decisions: z.array(entrySchema),
  notes: z.array(entrySchema),
  createdAt: timestamp,
  updatedAt: timestamp,
});

export type NewProjectErrors = Partial<Record<"title" | "brief", string>>;

export type NewProjectResult =
  | { success: true; data: z.infer<typeof newProjectSchema> }
  | { success: false; errors: NewProjectErrors };

/** Validates form input and returns the first error message per field. */
export function parseNewProject(input: unknown): NewProjectResult {
  const result = newProjectSchema.safeParse(input);
  if (result.success) return { success: true, data: result.data };

  const errors: NewProjectErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if ((field === "title" || field === "brief") && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return { success: false, errors };
}
