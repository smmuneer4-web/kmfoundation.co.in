import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ChevronDown, Volume2, VolumeX } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1];
const ytId = (url = "") => (url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1];

let ytApi;
const loadYT = () => {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!ytApi) {
    ytApi = new Promise((resolve) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        resolve(window.YT);
      };
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.body.appendChild(tag);
    });
  }
  return ytApi;
};

/** YouTube background that loops forever (restarts just before the end screen). */
const YouTubeLoop = ({ id, muted }) => {
  const holder = useRef(null);
  const player = useRef(null);
  useEffect(() => {
    let alive = true;
    let timer;
    const box = holder.current;
    loadYT().then((YT) => {
      if (!alive || !box) return;
      const el = document.createElement("div");
      box.appendChild(el);
      player.current = new YT.Player(el, {
        videoId: id,
        host: "https://www.youtube.com",
        playerVars: { autoplay: 1, mute: 1, controls: 0, loop: 1, playlist: id, playsinline: 1, rel: 0, modestbranding: 1, disablekb: 1, iv_load_policy: 3, origin: window.location.origin },
        events: {
          onReady: (e) => {
            e.target.mute();
            e.target.playVideo();
            timer = setInterval(() => {
              const p = player.current;
              if (!p?.getDuration) return;
              const d = p.getDuration();
              if (d && p.getCurrentTime() >= d - 0.6) p.seekTo(0, true);
              if (p.getPlayerState?.() === 2 || p.getPlayerState?.() === 0) p.playVideo();
            }, 400);
          },
          onStateChange: (e) => {
            if (e.data === 0) {
              e.target.seekTo(0, true);
              e.target.playVideo();
            }
          },
        },
      });
    });
    return () => {
      alive = false;
      clearInterval(timer);
      player.current?.destroy?.();
      player.current = null;
      if (box) box.innerHTML = "";
    };
  }, [id]);
  useEffect(() => {
    const p = player.current;
    if (!p?.mute) return;
    if (muted) p.mute();
    else p.unMute();
  }, [muted]);
  return (
    <div className="km-yt pointer-events-none absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2" data-testid="hero-youtube" ref={holder} />
  );
};

const VideoBg = ({ url, muted }) => {
  const id = ytId(url);
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.muted = muted;
  }, [muted]);
  if (id) return <YouTubeLoop id={id} muted={muted} />;
  return <video ref={ref} src={url} autoPlay muted loop playsInline onEnded={(e) => e.currentTarget.play()} className="absolute inset-0 h-full w-full object-cover" data-testid="hero-video" />;
};

const Slides = ({ images, index }) => (
  <AnimatePresence>
    <motion.img
      key={images[index] + index}
      src={images[index]}
      alt=""
      initial={{ opacity: 0, scale: index % 2 ? 1.18 : 1.02 }}
      animate={{ opacity: 1, scale: index % 2 ? 1.02 : 1.18 }}
      exit={{ opacity: 0 }}
      transition={{ opacity: { duration: 1.8, ease: "easeInOut" }, scale: { duration: 9, ease: "linear" } }}
      className="absolute inset-0 h-full w-full object-cover"
    />
  </AnimatePresence>
);

const Words = ({ text }) => (
  <span className="block">
    {text.split(" ").map((w, i) => (
      <span key={i} className="mr-[0.25em] inline-block overflow-hidden pb-1 align-bottom">
        <motion.span className="inline-block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.9 + i * 0.08, ease: EASE }}>
          {w}
        </motion.span>
      </span>
    ))}
  </span>
);

export default function CinematicHero({ data }) {
  const images = (data.images || []).filter(Boolean);
  const hasVideo = !!data.videoUrl;
  const [i, setI] = useState(0);
  const [muted, setMuted] = useState(true);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  useEffect(() => {
    if (hasVideo || images.length < 2) return undefined;
    const t = setInterval(() => setI((v) => (v + 1) % images.length), 7000);
    return () => clearInterval(t);
  }, [hasVideo, images.length]);

  return (
    <section ref={ref} data-testid="home-hero" className="relative flex h-[calc(100svh-46px)] min-h-[520px] items-end overflow-hidden bg-black">
      <motion.div style={{ y }} className="absolute inset-0">
        {hasVideo ? <VideoBg url={data.videoUrl} muted={muted} /> : images.length > 0 && <Slides images={images} index={i % images.length} />}
      </motion.div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.25)_0%,rgba(0,0,0,0.05)_35%,rgba(0,0,0,0.75)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.55)_100%)]" />
      <div className="km-grain pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-overlay" />
      <motion.div initial={{ height: "12vh" }} animate={{ height: 0 }} transition={{ duration: 1.4, delay: 0.2, ease: EASE }} className="absolute inset-x-0 top-0 z-20 bg-black" />
      <motion.div initial={{ height: "12vh" }} animate={{ height: 0 }} transition={{ duration: 1.4, delay: 0.2, ease: EASE }} className="absolute inset-x-0 bottom-0 z-20 bg-black" />

      <motion.div style={{ opacity: fade }} className="relative z-10 mx-auto w-full max-w-[1500px] px-6 pb-24 sm:px-12 lg:px-[9.5%] lg:pb-28">
        <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1, delay: 0.7, ease: EASE }} className="mb-6 block h-[3px] w-20 origin-left bg-km-red" />
        <h1 className="max-w-[900px] font-inter text-4xl font-bold leading-[1.08] text-white sm:text-5xl lg:text-[64px]" data-testid="home-hero-title">
          <Words text={data.title || ""} />
        </h1>
        {data.subtitle && (
          <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1.5 }} className="mt-6 max-w-[720px] font-inter text-base leading-7 text-white/85 sm:text-lg">
            {data.subtitle}
          </motion.p>
        )}
        {data.buttonText && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1.8 }}>
            <Link to={data.buttonLink || "/contact-us"} data-testid="hero-cta" className="mt-9 inline-block bg-km-red px-8 py-4 font-inter text-sm font-semibold uppercase tracking-wider text-white transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-km-redDark">
              {data.buttonText}
            </Link>
          </motion.div>
        )}
      </motion.div>

      <div className="absolute bottom-8 left-6 z-10 flex items-center gap-4 font-inter text-sm text-white/80 sm:left-auto sm:right-12 lg:right-[9.5%]">
        {!hasVideo && (
          images.length > 1 && (
            <>
              <span data-testid="hero-counter">{String((i % images.length) + 1).padStart(2, "0")}</span>
              <div className="flex gap-2">
                {images.map((_, idx) => (
                  <button key={idx} onClick={() => setI(idx)} aria-label={`Slide ${idx + 1}`} data-testid={`hero-dot-${idx}`} className="relative h-[3px] w-10 overflow-hidden bg-white/30">
                    {idx === i % images.length && <motion.span key={i} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 7, ease: "linear" }} className="absolute inset-0 origin-left bg-km-red" />}
                  </button>
                ))}
              </div>
              <span>{String(images.length).padStart(2, "0")}</span>
            </>
          )
        )}
      </div>
      {hasVideo && (
        <button onClick={() => setMuted((m) => !m)} data-testid="hero-mute-toggle" aria-label={muted ? "Turn sound on" : "Turn sound off"} className="absolute bottom-[84px] right-5 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-black/40 text-white backdrop-blur-md transition-[background-color,transform] duration-300 hover:scale-105 hover:bg-km-red sm:bottom-[96px] sm:right-8 sm:h-12 sm:w-12">
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
      )}
      <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity }} className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 text-white/70 sm:block">
        <ChevronDown className="h-6 w-6" />
      </motion.div>
    </section>
  );
}
