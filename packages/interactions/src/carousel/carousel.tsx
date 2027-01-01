import { m, useScroll } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { visuallyHidden } from "../lib/visually-hidden.css";
import * as css from "./carousel.css";
import { useReduceMotion } from "../lib/reduced-motion";

export interface CarouselItem {
  /** Unique within the carousel */
  id: string;
  /** Content of the slide */
  content: ReactNode;
}

export interface CarouselLabels {
  /** Accessible name of the previous button */
  previous: string;
  /** Accessible name of the next button */
  next: string;
  /** Name of each slide; position starts at 1 */
  slide: (position: number, total: number) => string;
}

const LABELS: CarouselLabels = {
  previous: "Previous slide",
  next: "Next slide",
  slide: (position, total) => `${position} of ${total}`,
};

export interface CarouselProps {
  /** Slides in order */
  items: readonly CarouselItem[];
  /** Accessible name of the carousel */
  label: string;
  /** Id of the slide at the start of the row (controlled); setting it scrolls there */
  value?: string;
  /** Slide to start at when `value` is not given (uncontrolled, default the first) */
  defaultValue?: string;
  /** Called with the id of the slide at the start of the row whenever it changes, also for slides passed while scrolling */
  onValueChange?: (value: string) => void;
  /** Text the component writes itself. Pass them to translate */
  labels?: Partial<CarouselLabels>;
  /** Class of the root `<section>` */
  className?: string;
  /** The scrolling row. Set slide width with `--carousel-slide` and gap with `--carousel-gap` */
  trackClassName?: string;
  /** Class of each slide */
  slideClassName?: string;
  /** Previous and next buttons */
  controlClassName?: string;
  /** The bar that fills as you scroll */
  progressClassName?: string;
}

/**
 * A row of slides on native scroll snapping, so touch and trackpad swipes feel like the platform.
 * Buttons and ←/→ move one slide, and a bar fills with scroll progress (transform only).
 */
export function Carousel({
  items,
  label,
  value,
  defaultValue,
  onValueChange,
  labels,
  className,
  trackClassName,
  slideClassName,
  controlClassName,
  progressClassName,
}: CarouselProps) {
  const text = { ...LABELS, ...labels };
  const id = useId();
  const reduce = useReduceMotion();
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(index);
  useEffect(() => {
    indexRef.current = index;
  });
  // 스크롤 처리기는 한 번 붙는다 — 그 안에서 최신 items·onValueChange 를 쓴다
  const latest = useRef({ items, onValueChange });
  useEffect(() => {
    latest.current = { items, onValueChange };
  });
  const { scrollXProgress } = useScroll({ container: trackRef });
  const count = items.length;

  // 스크롤 위치에서 지금 슬라이드를 구한다 — 손가락으로 밀었을 때도 맞도록
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const slides = [...track.children] as HTMLElement[];
        const left = track.scrollLeft;
        let nearest = 0;
        for (const [i, slide] of slides.entries()) {
          if (Math.abs(slide.offsetLeft - left) < Math.abs(slides[nearest]!.offsetLeft - left))
            nearest = i;
        }
        // 끝까지 밀었으면 마지막 슬라이드 (여러 장이 한 화면에 보일 때)
        if (left + track.clientWidth >= track.scrollWidth - 2) nearest = slides.length - 1;
        setIndex((current) => {
          if (current !== nearest) {
            const item = latest.current.items[nearest];
            if (item) latest.current.onValueChange?.(item.id);
          }
          return nearest;
        });
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", onScroll);
    };
  }, []);

  // ←/→ 는 포커스가 이 안(목록·슬라이드 안의 링크·버튼)에 있을 때만
  const goRef = useRef((_delta: number) => {});
  useEffect(() => {
    goRef.current = (delta) => go(index + delta);
  });
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select")) return;
      e.preventDefault();
      // 바깥(갤러리 모달 등)이 같은 화살표로 함께 움직이지 않게
      e.stopPropagation();
      goRef.current(e.key === "ArrowRight" ? 1 : -1);
    };
    root.addEventListener("keydown", onKey);
    return () => root.removeEventListener("keydown", onKey);
  }, []);

  function go(next: number) {
    const track = trackRef.current;
    const slide = track?.children[Math.max(0, Math.min(count - 1, next))] as
      | HTMLElement
      | undefined;
    if (!track || !slide) return;
    track.scrollTo({ left: slide.offsetLeft, behavior: reduce ? "instant" : "smooth" });
  }

  // 바깥에서 정한 슬라이드로 — 손으로 밀어 같은 값이 돌아온 경우는 이미 그 자리다
  const wanted = value === undefined ? -1 : items.findIndex((item) => item.id === value);
  const goTo = useRef(go);
  useEffect(() => {
    goTo.current = go;
  });
  useEffect(() => {
    if (wanted >= 0 && wanted !== indexRef.current) goTo.current(wanted);
  }, [wanted]);

  // 처음 위치 — 애니메이션 없이 그 자리에서 시작한다
  const initial = useRef(value === undefined ? defaultValue : undefined);
  useEffect(() => {
    const track = trackRef.current;
    const at = latest.current.items.findIndex((item) => item.id === initial.current);
    const slide = track?.children[at] as HTMLElement | undefined;
    if (track && slide) track.scrollTo({ left: slide.offsetLeft, behavior: "instant" });
  }, []);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      ref={rootRef}
      className={cx(css.root, className)}
    >
      <ul
        ref={trackRef}
        id={`${id}-track`}
        // 스크롤되는 영역은 키보드로도 들어올 수 있어야 한다 (axe scrollable-region-focusable) — 들어와서 ←/→ 로 넘긴다
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={cx(css.track, trackClassName)}
      >
        {items.map((item, i) => (
          <li
            key={item.id}
            aria-roledescription="slide"
            aria-label={text.slide(i + 1, count)}
            className={cx(css.slide, slideClassName)}
          >
            {item.content}
          </li>
        ))}
      </ul>
      <div className={css.bar}>
        <button
          type="button"
          className={cx(css.control, controlClassName)}
          aria-label={text.previous}
          aria-controls={`${id}-track`}
          aria-disabled={index === 0}
          onClick={() => go(index - 1)}
        >
          <Icon d="M10 3L5 8l5 5" />
        </button>
        <div className={css.progressTrack} aria-hidden>
          <m.div
            className={cx(css.progress, progressClassName)}
            style={{ scaleX: scrollXProgress }}
          />
        </div>
        <button
          type="button"
          className={cx(css.control, controlClassName)}
          aria-label={text.next}
          aria-controls={`${id}-track`}
          aria-disabled={index === count - 1}
          onClick={() => go(index + 1)}
        >
          <Icon d="M6 3l5 5-5 5" />
        </button>
        <p className={visuallyHidden} aria-live="polite">
          {text.slide(index + 1, count)}
        </p>
      </div>
    </section>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
      <path d={d} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}
