import { useCallback, useEffect, useState } from "react";
import type { Page } from "../types";
import { hashForPage, PAGES, pageFromHash } from "../lib/routes";

/**
 * Página actual sincronizada con la URL (#/tareas). Funciona el botón Atrás
 * y se puede guardar o compartir el link de cada sección.
 */
export function useHashRoute(): [Page, (page: Page) => void] {
  const [page, setPage] = useState<Page>(() => pageFromHash(window.location.hash));

  useEffect(() => {
    const onChange = () => setPage(pageFromHash(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  useEffect(() => {
    document.title = `${PAGES[page].label} · Student Life OS`;
  }, [page]);

  const navigate = useCallback((next: Page) => {
    if (hashForPage(next) !== window.location.hash) window.location.hash = hashForPage(next);
    setPage(next);
  }, []);

  return [page, navigate];
}
