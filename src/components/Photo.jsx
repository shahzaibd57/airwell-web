import Image from 'next/image';
import { imageAssets } from '@/lib/image-assets';

export default function Photo({ src, alt, className = '', priority = false, sizes = '(max-width: 700px) 100vw, 33vw' }) {
  const asset = imageAssets[src];
  return <div className={`photo ${className}`}>
    {src?.startsWith('/images/') ? <Image src={asset || src} alt={alt} fill sizes={sizes} preload={priority} placeholder={asset ? 'blur' : 'empty'} style={{ objectFit: 'cover' }}/> : <img src={src} alt={alt} loading="lazy"/>}
  </div>;
}
