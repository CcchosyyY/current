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

/**
 * 기사 사진. 이미지 최적화 서버가 원본을 못 받으면(TechCrunch가 403을 주는 경우 등) 브라우저가 원본을 직접 받고,
 * 그것도 안 되면 깨진 이미지 아이콘 대신 fallback을 보여준다
 */
export default function ArticleImage({ src, alt, sizes, className, priority, wrapperClassName, fallback = null }: ArticleImageProps) {
  const [failed, setFailed] = useState<{ src: string; times: number } | null>(null);
  const failures = failed && failed.src === src ? failed.times : 0;
  const ok = src !== null && failures < 2;
  if (!ok && !fallback) return null;
  return (
    <div className={wrapperClassName}>
      {ok ? (
        <Image
          key={failures}
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          unoptimized={failures > 0}
          className={className}
          onError={() => setFailed({ src, times: failures + 1 })}
        />
      ) : (
        fallback
      )}
    </div>
  );
}
