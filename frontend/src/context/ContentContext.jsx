import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../lib/api";
import { DEFAULT_PAGES, DEFAULT_SETTINGS } from "../cms/defaults";

const ContentContext = createContext(null);

export const ContentProvider = ({ children }) => {
  const [stored, setStored] = useState({});
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get("/content");
      setStored(data || {});
    } catch {
      setStored({});
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const getPage = (slug) => stored[slug] || DEFAULT_PAGES[slug] || [];
  const settings = { ...DEFAULT_SETTINGS, ...(stored.settings || {}) };

  return <ContentContext.Provider value={{ ready, getPage, settings, refresh, stored }}>{children}</ContentContext.Provider>;
};

export const useContent = () => useContext(ContentContext);
