import type { Metadata } from "next";
import OpenDiagnosis from "@/components/diagnosis/OpenDiagnosis";
import { getServerMessages } from "@/lib/i18n/server";
import { isTypeKey } from "@/modules/diagnosis/types";

interface Props {
  searchParams: Promise<{ type?: string | string[] }>;
}

// 공유용 주소: 미리보기 제목만 만들고 홈의 진단 화면으로 보낸다.
// 공유 링크에는 유형만 들어간다 (?type=) — 질문·비율은 싣지 않는다
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const [{ type }, m] = await Promise.all([searchParams, getServerMessages()]);
  const title = isTypeKey(type) ? m.diagnosis.shareTitle(m.diagnosis.types[type].name) : m.diagnosis.title;
  return { title, description: m.diagnosis.sub, openGraph: { title, description: m.diagnosis.sub } };
}

export default async function DiagnosisPage({ searchParams }: Props) {
  const { type } = await searchParams;
  return <OpenDiagnosis type={isTypeKey(type) ? type : null} />;
}
