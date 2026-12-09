"use client";

import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, X } from 'lucide-react';
import Photo from './Photo';

export default function ProductGallery({ item }) {
  const images = [...new Set([item.image, ...(Array.isArray(item.galleryImages) ? item.galleryImages : [])].filter(Boolean))];
  const [selected, setSelected] = useState(0);
  const dialog = useRef(null);
  const current = images[selected] || item.image;
  const selectImage = index => setSelected((index + images.length) % images.length);

  function showZoom() {
    if (!dialog.current?.open) dialog.current?.showModal();
  }

  return <div className="product-gallery">
    <div className="product-gallery-stage">
      <Photo src={current} alt={`${item.name}${images.length > 1 ? `, image ${selected + 1} of ${images.length}` : ''}`} sizes="(max-width: 800px) 100vw, 50vw"/>
      <button type="button" className="product-zoom-trigger" onClick={showZoom} aria-label={`Zoom image of ${item.name}`}>
        <ZoomIn size={19}/><span>Zoom image</span>
      </button>
    </div>
    {images.length > 1 && <div className="product-gallery-thumbnails" aria-label="Product images">
      {images.map((src, index) => <button type="button" key={`${src}-${index}`} className={selected === index ? 'active' : ''} onClick={() => selectImage(index)} aria-label={`Show image ${index + 1} of ${images.length}`} aria-pressed={selected === index}>
        <Photo src={src} alt="" sizes="72px"/>
      </button>)}
    </div>}
    <dialog className="product-image-dialog" ref={dialog} aria-label={`Image viewer for ${item.name}`} onClose={() => dialog.current?.removeAttribute('open')} onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
      <div className="product-image-dialog-head"><span>{item.name} · Image {selected + 1} of {images.length}</span><button type="button" className="icon-btn" onClick={() => dialog.current?.close()} aria-label="Close image viewer"><X/></button></div>
      <div className="product-image-dialog-view">
        <Photo src={current} alt={`${item.name}, enlarged image ${selected + 1}`} sizes="95vw"/>
        {images.length > 1 && <>
          <button type="button" className="icon-btn gallery-previous" onClick={() => selectImage(selected - 1)} aria-label="Previous image"><ChevronLeft/></button>
          <button type="button" className="icon-btn gallery-next" onClick={() => selectImage(selected + 1)} aria-label="Next image"><ChevronRight/></button>
        </>}
      </div>
    </dialog>
  </div>;
}
