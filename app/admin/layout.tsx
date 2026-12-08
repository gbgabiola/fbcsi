import type { ReactNode } from "react";
import { CmsShell } from "./cms-shell";
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <CmsShell>{children}</CmsShell>;
}
