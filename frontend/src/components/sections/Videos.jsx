import { useEffect, useState } from "react";
import { Play, Youtube, X, Check } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useVideos } from "../../context/VideoContext";
import { Stagger, StaggerItem, Reveal } from "../motion";

const Thumb = ({ id, className, alt }) => {
  const [src, setSrc] = useState(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`);
  useEffect(() => {
    setSrc(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`);
  }, [id]);
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onLoad={(e) => e.currentTarget.naturalWidth <= 120 && setSrc(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`)}
      onError={() => setSrc(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`)}
    />
  );
};

/** Full-section background: selected video's thumbnail; plays in place. */
export const VideoBackdrop = ({ fallbackImage }) => {
  const { videos, selected, playing, setPlaying, ensure, stageRef } = useVideos();
  useEffect(() => {
    ensure();
  }, [ensure]);
  const v = videos[selected];
  return (
    <div ref={stageRef} className="absolute inset-0" data-testid="video-stage">
      <AnimatePresence>
        <motion.div key={v?.id || "fallback"} initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }} className="absolute inset-0">
          {v ? <Thumb id={v.id} alt={v.title} className="h-full w-full object-cover" /> : fallbackImage && <img src={fallbackImage} alt="" className="h-full w-full object-cover" />}
        </motion.div>
      </AnimatePresence>
      <AnimatePresence>
        {v && playing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-30 bg-black" data-testid="video-player-wrap">
            <iframe
              key={v.id}
              title={v.title}
              src={`https://www.youtube.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1&origin=${encodeURIComponent(window.location.origin)}`}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
              data-testid="video-player"
            />
            <button onClick={() => setPlaying(false)} aria-label="Close video" data-testid="video-close" className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-white transition-colors hover:bg-km-red sm:right-5 sm:top-5">
              <X className="h-5 w-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const PlayButton = ({ label }) => {
  const { videos, selected, setPlaying } = useVideos();
  const v = videos[selected];
  return (
    <div className="flex flex-col items-start text-white lg:items-end lg:text-right">
      <button
        type="button"
        onClick={() => v && setPlaying(true)}
        disabled={!v}
        aria-label="Play video"
        data-testid="explore-globe-play"
        className="km-pulse relative flex h-16 w-16 items-center justify-center rounded-full border-[6px] border-white/30 bg-km-red transition-transform duration-300 hover:scale-110 disabled:opacity-60 sm:h-20 sm:w-20 sm:border-8 lg:h-24 lg:w-24 lg:border-[10px]"
      >
        <Play className="ml-1 h-6 w-6 sm:h-8 sm:w-8" fill="currentColor" />
      </button>
      {label && <p className="mt-6 max-w-xs font-inter text-2xl font-medium sm:mt-8 sm:text-3xl">{label}</p>}
      {v && <p className="mt-2 max-w-sm font-inter text-sm text-white/80" data-testid="video-selected-title">{v.title}</p>}
    </div>
  );
};

export const VideoList = ({ title }) => {
  const { videos, selected, playing, pick, ensure, status } = useVideos();
  useEffect(() => {
    ensure();
  }, [ensure]);
  return (
    <div className="relative mx-auto max-w-[1400px] px-6">
      {title && (
        <Reveal className="mb-8 flex items-center gap-3 text-white">
          <Youtube className="h-7 w-7" />
          <h3 className="font-inter text-2xl font-semibold">{title}</h3>
        </Reveal>
      )}
      {status === "loading" && <p className="font-inter text-white/80">Loading videos…</p>}
      {status === "error" && <p className="font-inter text-white/80">Videos are unavailable right now.</p>}
      <Stagger className="km-scroll flex snap-x gap-5 overflow-x-auto pb-4" gap={0.06}>
        {videos.map((v, i) => (
          <StaggerItem key={v.id} className="w-[260px] shrink-0 snap-start sm:w-[320px]">
            <button
              onClick={() => pick(i)}
              data-testid={`video-item-${i}`}
              className={`gallery-item group relative block aspect-video w-full overflow-hidden text-left shadow-xl ${selected === i ? "ring-4 ring-white ring-offset-2 ring-offset-km-red" : ""}`}
            >
              <img src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} alt={v.title} loading="lazy" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <span className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-km-red text-white shadow-lg transition-transform duration-500 group-hover:scale-110">
                <Play className="ml-0.5 h-4 w-4" fill="currentColor" />
              </span>
              {selected === i && playing && <span className="absolute left-3 top-3 bg-km-red px-2 py-0.5 font-inter text-[11px] font-semibold uppercase text-white">Now playing</span>}
              <span className="absolute inset-x-0 bottom-0 px-4 pb-4">
                <h2 className="line-clamp-2 font-inter text-[15px] font-semibold leading-[24px] text-white">{v.title}</h2>
              </span>
            </button>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  );
};

/** Admin: tick which channel videos appear on the site (order = tick order). */
export const VideoPicker = ({ value = [], onChange, testId }) => {
  const { allVideos, ensure, status } = useVideos();
  useEffect(() => {
    ensure();
  }, [ensure]);
  const toggle = (id) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  return (
    <div>
      <p className="mb-2 text-xs text-[#888]">{value.length ? `${value.length} selected — shown in the order you ticked them.` : "None ticked — all latest channel videos are shown."}</p>
      {status === "error" && <p className="text-sm text-km-red">Could not load videos. Check the channel ID and save first.</p>}
      <div className="grid max-h-[420px] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3 lg:grid-cols-4">
        {allVideos.map((v) => {
          const n = value.indexOf(v.id);
          return (
            <button type="button" key={v.id} onClick={() => toggle(v.id)} data-testid={`${testId}-${v.id}`} className={`relative border-2 text-left transition-colors ${n >= 0 ? "border-km-red" : "border-transparent"}`}>
              <img src={v.thumbnail} alt="" className="aspect-video w-full object-cover" />
              <p className="line-clamp-2 p-1.5 text-[11px] leading-4">{v.title}</p>
              {n >= 0 && <span className="absolute right-1 top-1 flex h-6 min-w-6 items-center justify-center gap-0.5 rounded-full bg-km-red px-1.5 text-[11px] font-bold text-white"><Check className="h-3 w-3" />{n + 1}</span>}
            </button>
          );
        })}
      </div>
      {value.length > 0 && <button type="button" onClick={() => onChange([])} className="mt-2 text-xs text-km-red underline" data-testid={`${testId}-clear`}>Clear selection (show all)</button>}
    </div>
  );
};
