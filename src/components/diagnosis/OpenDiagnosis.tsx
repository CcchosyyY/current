"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { TypeKey } from "@/modules/diagnosis/types";

/** 공유 주소(/diagnosis)로 온 사람을 홈의 진단 화면으로 보낸다 */
export default function OpenDiagnosis({ type }: { type: TypeKey | null }) {
  const router = useRouter();
  useEffect(() => {
    router.replace(`/?view=diagnosis${type ? `&type=${type}` : ""}`);
  }, [router, type]);
  return null;
}
