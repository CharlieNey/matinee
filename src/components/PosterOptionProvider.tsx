"use client";

import { createContext, useContext } from "react";
import type { PosterOption } from "@/lib/posterOption";

/* Poster comparison (branch posters-2 only): the option the server read from
   the cookie, handed to every poster and card. See src/lib/posterOption.ts. */
const PosterOptionContext = createContext<PosterOption>("before");

export function PosterOptionProvider({
  option,
  children,
}: {
  option: PosterOption;
  children: React.ReactNode;
}) {
  return (
    <PosterOptionContext.Provider value={option}>
      {children}
    </PosterOptionContext.Provider>
  );
}

export function usePosterOption(): PosterOption {
  return useContext(PosterOptionContext);
}
