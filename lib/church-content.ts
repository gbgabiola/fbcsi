export const churchContentFields = [
  [
    "aboutText",
    "Church story",
    "Share the church’s history and life together. Leave blank to hide this section.",
  ],
  [
    "ministriesText",
    "Ministry information",
    "Describe current ministries and how visitors can take part. Leave blank to hide this section.",
  ],
  [
    "statementOfFaith",
    "Approved statement of faith",
    "Publish only a statement approved by the church. Leave blank to keep showing the general Fundamental Baptist beliefs, which are labeled as general background rather than this church’s statement.",
  ],
] as const;
export type ChurchContentKey = (typeof churchContentFields)[number][0];
export type ChurchContentValues = Record<ChurchContentKey, string>;
export function churchContentFromForm(form: FormData): ChurchContentValues {
  const result = {} as ChurchContentValues;
  for (const [key, label] of churchContentFields) {
    const value = form.get(key);
    if (value !== null && typeof value !== "string")
      throw Object.assign(new Error(label + " must be plain text."), {
        field: key,
      });
    const text = (value || "").trim();
    if (text.length > 5000)
      throw Object.assign(
        new Error(label + " must be at most 5,000 characters."),
        { field: key },
      );
    result[key] = text;
  }
  return result;
}
