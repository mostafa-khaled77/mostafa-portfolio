"use client";

import { useEffect, useRef, useState } from "react";

type CertItem = { src: string; alt: string };

export default function CertLightbox({ items }: { items: CertItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);
  const openerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const activeItem = activeIndex === null ? null : items[activeIndex];

  useEffect(() => {
    if (!activeItem) return;

    const previousOverflow = document.body.style.overflow;
    const frame = requestAnimationFrame(() => setVisible(true));
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setVisible(false);
        setActiveIndex(null);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    closeRef.current?.focus();

    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      openerRef.current?.focus();
    };
  }, [activeItem]);

  function close() {
    setVisible(false);
    setActiveIndex(null);
  }

  return (
    <>
      {items.map((item, index) => (
        <button
          className="certwrap"
          key={`${item.src}-${index}`}
          type="button"
          aria-label={`View ${item.alt}`}
          onClick={(event) => {
            openerRef.current = event.currentTarget;
            setActiveIndex(index);
          }}
        >
          <img className="cert-image" src={item.src} alt="" loading="lazy" decoding="async" />
        </button>
      ))}

      {activeItem && (
        <div
          className={`cert-lightbox${visible ? " is-open" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.alt}
          tabIndex={-1}
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <button
            className="cert-lightbox-close"
            type="button"
            aria-label="Close certificate preview"
            ref={closeRef}
            onClick={close}
          >
            ×
          </button>
          <figure className="cert-lightbox-content">
            <img src={activeItem.src} alt={activeItem.alt} />
            <figcaption>{activeItem.alt}</figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
