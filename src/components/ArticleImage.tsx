"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";

interface ArticleImageProps {
  src: string | null;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  /** 이미지를 감싸는 상자. 이미지도 fallback도 없으면 상자째 사라진다 */
  wrapperClassName: string;
  /** 사진이 없거나 로딩에 실패했을 때 (원본 사이트가 403을 주는 경우 등) */
  fallback?: ReactNode;
}

/** 기사 사진. 깨진 이미지 아이콘 대신 fallback을 보여준다 */
export default function ArticleImage({ src, alt, sizes, className, priority, wrapperClassName, fallback = null }: ArticleImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const ok = src !== null && src !== failedSrc;
  if (!ok && !fallback) return null;
  return (
    <div className={wrapperClassName}>
      {ok ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={className} onError={() => setFailedSrc(src)} />
      ) : (
        fallback
      )}
    </div>
  );
}
