import { useEffect } from "react";
import { Play, Youtube } from "lucide-react";
import { motion } from "framer-motion";
import { useVideos } from "../../context/VideoContext";
import { Stagger, StaggerItem, Reveal } from "../motion";

export const VideoStage = ({ fallbackText }) => {
  const { videos, selected, playing, setPlaying, ensure, stageRef, status } = useVideos();
  useEffect(() => {
    ensure();
  }, [ensure]);
  const v = videos[selected];
  return (
    <div ref={stageRef} data-testid="video-stage" className="relative aspect-video w-full overflow-hidden bg-black shadow-2xl lg:w-[560px] xl:w-[680px]">
      {v && playing ? (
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
      ) : (
        <button
          type="button"
          onClick={() => v && setPlaying(true)}
          disabled={!v}
          data-testid="explore-globe-play"
          className="group absolute inset-0 flex h-full w-full items-center justify-center"
        >
          {v && <img src={v.thumbnail} alt={v.title} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />}
          <span className="absolute inset-0 bg-black/35" />
          <span className="km-pulse relative flex h-14 w-14 items-center justify-center rounded-full border-[6px] border-white/30 bg-km-red text-white transition-transform duration-300 group-hover:scale-110 sm:h-20 sm:w-20 sm:border-8 lg:h-24 lg:w-24 lg:border-[10px]">
            <Play className="ml-1 h-6 w-6 sm:h-8 sm:w-8" fill="currentColor" />
          </span>
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-4 pb-3 pt-10 text-left font-inter text-sm font-medium text-white sm:px-6 sm:pb-5 sm:text-lg">
            {v ? v.title : status === "error" ? "Videos are unavailable right now" : fallbackText}
          </span>
        </button>
      )}
      {v && (
        <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer" data-testid="video-open-youtube" className="absolute right-2 top-2 z-10 bg-black/60 px-2.5 py-1 font-inter text-[11px] font-medium text-white transition-colors hover:bg-km-red">
          Watch on YouTube
        </a>
      )}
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
          <StaggerItem key={v.id} className="w-[240px] shrink-0 snap-start sm:w-[280px]">
            <button onClick={() => pick(i)} data-testid={`video-item-${i}`} className={`group block w-full bg-white text-left shadow-xl transition-[transform,box-shadow] duration-300 hover:-translate-y-1 ${selected === i ? "ring-4 ring-white" : ""}`}>
              <div className="relative aspect-video overflow-hidden">
                <img src={v.thumbnail} alt={v.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
                <span className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-km-red text-white"><Play className="ml-0.5 h-5 w-5" fill="currentColor" /></span>
                </span>
                {selected === i && playing && (
                  <motion.span layoutId="now-playing" className="absolute left-2 top-2 bg-km-red px-2 py-0.5 font-inter text-[11px] font-semibold uppercase text-white">Now playing</motion.span>
                )}
              </div>
              <p className="line-clamp-2 h-[52px] px-3 py-2 font-inter text-[13px] font-medium leading-[18px] text-[#222]">{v.title}</p>
            </button>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  );
};
