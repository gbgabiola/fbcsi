export function settingsDraftSignature(form: FormData): string {
  return JSON.stringify(
    Array.from(form.entries()).filter(
      ([key]) => key !== "revision" && !key.startsWith("$ACTION_"),
    ),
  );
}
