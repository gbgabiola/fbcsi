import type { ReactNode } from "react";
import { CmsShell } from "./cms-shell";
import { requireAdministrator } from "./require-administrator";
export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireAdministrator();
  return <CmsShell>{children}</CmsShell>;
}
