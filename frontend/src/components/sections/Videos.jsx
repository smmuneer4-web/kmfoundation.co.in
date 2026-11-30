import { useEffect, useState } from "react";
import { Play, Youtube, X, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useVideos } from "../../context/VideoContext";
import { Reveal } from "../motion";

// Measure black letterbox bars baked into a thumbnail (fraction of height, top & bottom).
const measureBars = (img) => {
  try {
    const w = 64;
    const h = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * w));
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0, w, h);
    const px = ctx.getImageData(0, 0, w, h).data;
    const dark = (y) => {
      let sum = 0;
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        sum += px[i] + px[i + 1] + px[i + 2];
      }
      return sum / (w * 3) < 22;
    };
    let t = 0;
    while (t < h / 3 && dark(t)) t++;
    let b = 0;
    while (b < h / 3 && dark(h - 1 - b)) b++;
    return [t / h, b / h];
  } catch {
    return [0.12, 0.12];
  }
};

export const Thumb = ({ id, className = "", alt }) => {
  const [src, setSrc] = useState(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`);
  const [crop, setCrop] = useState(null);
  useEffect(() => {
    setSrc(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`);
    setCrop(null);
  }, [id]);
  const onLoad = (e) => {
    const img = e.currentTarget;
    if (img.naturalWidth <= 120) {
      setSrc(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
      return;
    }
    const [t, b] = measureBars(img);
    const keep = Math.max(0.5, 1 - t - b - 0.02);
    setCrop({ s: (1 / keep) * 1.04, y: t + b > 0 ? (t / (t + b)) * 100 : 50 });
  };
  return (
    <img
      src={src}
      alt={alt}
      crossOrigin="anonymous"
      className={className}
      style={crop ? { "--km-s": crop.s, transformOrigin: `50% ${crop.y}%` } : undefined}
      onLoad={onLoad}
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

const PER_PAGE = 4;

export const VideoList = ({ title }) => {
  const { videos, selected, playing, pick, ensure, status } = useVideos();
  const [page, setPage] = useState(0);
  useEffect(() => {
    ensure();
  }, [ensure]);
  const pages = Math.max(1, Math.ceil(videos.length / PER_PAGE));
  const shown = videos.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
  const cur = videos[selected];
  const go = (d) => setPage((p) => (p + d + pages) % pages);
  return (
    <Reveal className="relative mx-auto max-w-[1330px] px-4 sm:px-6" y={40}>
      <div className="overflow-hidden bg-white shadow-[0_40px_80px_rgba(0,0,0,0.45)]" data-testid="video-playlist">
        {status === "loading" && <p className="p-10 font-inter text-[#777]">Loading videos…</p>}
        {status === "error" && <p className="p-10 font-inter text-[#777]">Videos are unavailable right now.</p>}
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="km-scroll flex h-[420px] snap-x overflow-x-auto sm:h-[520px] lg:h-[600px] lg:overflow-hidden"
          >
            {shown.map((v, k) => {
              const i = page * PER_PAGE + k;
              const active = selected === i;
              return (
                <motion.button
                  key={v.id}
                  onClick={() => pick(i)}
                  data-testid={`video-item-${i}`}
                  initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
                  animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                  transition={{ duration: 1, delay: k * 0.12, ease: [0.19, 1, 0.22, 1] }}
                  className={`gallery-panel group relative h-full w-[72%] shrink-0 snap-start overflow-hidden text-left sm:w-[45%] lg:w-auto lg:flex-1 ${active ? "is-current" : ""}`}
                >
                  <Thumb id={v.id} alt={v.title} />
                  <span className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/30 transition-opacity duration-500 group-hover:opacity-70" />
                  <h2 className="absolute left-5 right-5 top-5 line-clamp-2 font-inter text-[13px] font-medium leading-5 text-white drop-shadow sm:text-sm">{v.title}</h2>
                  <span className="absolute bottom-6 left-5 flex h-12 w-12 scale-90 items-center justify-center rounded-full bg-white/90 text-km-red opacity-0 shadow-lg transition-[opacity,transform] duration-500 group-hover:scale-100 group-hover:opacity-100">
                    <Play className="ml-0.5 h-5 w-5" fill="currentColor" />
                  </span>
                  <span className={`absolute inset-x-0 bottom-0 h-1 origin-left bg-km-red transition-transform duration-700 ${active ? "scale-x-100" : "scale-x-0"}`} />
                  {active && playing && <span className="absolute bottom-6 right-5 rounded bg-km-red px-2 py-0.5 font-inter text-[11px] font-semibold uppercase text-white">Now playing</span>}
                </motion.button>
              );
            })}
          </motion.div>
        </AnimatePresence>
        <div className="grid md:grid-cols-2">
          <div className="bg-white px-6 py-8 sm:px-8 sm:py-10 lg:min-h-[176px]">
            <div className="flex items-center gap-3">
              <Youtube className="h-6 w-6 text-km-red" />
              <h3 className="font-inter text-2xl font-semibold text-[#111] sm:text-3xl">{title || "Our Videos"}</h3>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-6 bg-[#e3e3e3] px-6 py-8 sm:px-8 sm:py-10">
            <p className="line-clamp-2 font-inter text-[15px] leading-6 text-[#333]" data-testid="video-playlist-current">{cur?.title}</p>
            <div className="flex items-center justify-between gap-4">
              <button onClick={() => cur && pick(selected)} data-testid="video-playlist-play" className="inline-flex items-center gap-2 bg-km-red px-5 py-3 font-inter text-sm font-semibold text-white transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-km-redDark">
                <Play className="h-4 w-4" fill="currentColor" /> Play video
              </button>
              {pages > 1 && (
                <div className="flex items-center gap-3 font-inter text-sm text-[#555]">
                  <button onClick={() => go(-1)} aria-label="Previous videos" data-testid="video-playlist-prev" className="flex h-10 w-10 items-center justify-center border border-[#bbb] transition-colors hover:border-km-red hover:bg-km-red hover:text-white"><ChevronLeft className="h-4 w-4" /></button>
                  <span data-testid="video-playlist-page">{String(page + 1).padStart(2, "0")} / {String(pages).padStart(2, "0")}</span>
                  <button onClick={() => go(1)} aria-label="Next videos" data-testid="video-playlist-next" className="flex h-10 w-10 items-center justify-center border border-[#bbb] transition-colors hover:border-km-red hover:bg-km-red hover:text-white"><ChevronRight className="h-4 w-4" /></button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Reveal>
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
