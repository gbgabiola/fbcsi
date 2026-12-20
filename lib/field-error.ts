/** Validation errors may name the form field (and row, for repeated fields) to correct. */
export function fieldError(message: string, field: string, index = 0) {
  return Object.assign(new Error(message), { field, index });
}

export function invalidField(
  error: unknown,
): { name: string; index: number } | undefined {
  if (
    !(error instanceof Error) ||
    !("field" in error) ||
    typeof error.field !== "string"
  )
    return undefined;
  const index =
    "index" in error && Number.isSafeInteger(error.index)
      ? Number(error.index)
      : 0;
  return { name: error.field, index };
}
