import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { api } from "../lib/api";
import { useContent } from "./ContentContext";

const VideoContext = createContext(null);

export const VideoProvider = ({ children }) => {
  const { settings } = useContent();
  const channel = settings.youtubeChannelId;
  const [allVideos, setAllVideos] = useState([]);
  const [status, setStatus] = useState("idle");
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const stageRef = useRef(null);
  const wanted = useRef(false);

  const load = useCallback(async () => {
    if (!channel) return;
    setStatus("loading");
    try {
      const { data } = await api.get("/youtube/videos", { params: { channel_id: channel } });
      setAllVideos(data);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [channel]);

  const ensure = useCallback(() => {
    if (!wanted.current) {
      wanted.current = true;
      load();
    }
  }, [load]);

  useEffect(() => {
    if (wanted.current) load();
  }, [load]);

  const chosen = settings.youtubeVideoIds || [];
  const videos = chosen.length ? chosen.map((id) => allVideos.find((v) => v.id === id)).filter(Boolean) : allVideos;

  const pick = (i) => {
    setSelected(i);
    setPlaying(true);
    stageRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <VideoContext.Provider value={{ videos, allVideos, status, selected, playing, setPlaying, pick, ensure, stageRef }}>
      {children}
    </VideoContext.Provider>
  );
};

export const useVideos = () => useContext(VideoContext);
