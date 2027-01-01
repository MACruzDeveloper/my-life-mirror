import { lazy, useState } from "react";
import type { BreadcrumbItem } from "@shared/ui/components/Breadcrumbs";
import { ProtectedLayout } from "@shared/ui/components/ProtectedLayout";
import { DEFAULT_PAGE_FRAME, PageFrameContext } from "@shared/ui/context/PageFrame";

// En su propio archivo, como las demás pantallas (App.tsx): al navegar, la página anterior se queda hasta que llega.
const AccountPage = lazy(() => import("./AccountPage").then((module) => ({ default: module.AccountPage })));

/**
 * El marco de "Mi perfil": la cabecera y el menú lateral. Una sección puede pedir la pantalla entera
 * (`usePageFrame`): la primera entrevista va sin menú, como un capítulo más tras la bienvenida.
 */
export function ProfileFrame({ breadcrumbs }: { breadcrumbs?: BreadcrumbItem[] }) {
  const [frame, setFrame] = useState(DEFAULT_PAGE_FRAME);

  return (
    <PageFrameContext value={setFrame}>
      <ProtectedLayout wide overlayHeader={frame.overlayHeader}>
        <AccountPage breadcrumbs={breadcrumbs} fullScreen={frame.fullScreen} />
      </ProtectedLayout>
    </PageFrameContext>
  );
}
