"use client";

import { createContext } from "react";
export type StudioPane = "draft" | "coach" | "checklist";
/** Only switches a visible UI pane; it never triggers a business action or moves focus. */
export const StudioPaneContext = createContext<((pane: StudioPane) => void) | null>(null);
