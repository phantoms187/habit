import { createContext, useContext } from "react";

/** Dashboard sidebar pencil ↔ DailyBoard display/edit mode. */
export const DashboardEditContext = createContext({
  editing: false,
  toggleEditing: () => {}
});

export const useDashboardEdit = () => useContext(DashboardEditContext);
