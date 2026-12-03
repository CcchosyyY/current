// 진단 결과의 질문을 비교 입력칸으로 넘긴다. 질문이 주소에 남지 않게 sessionStorage를 쓴다
// (같은 탭이면 Google 로그인을 다녀와도 남아 있다).
const KEY = "current:compare-prefill";

export function setComparePrefill(text: string): void {
  try {
    sessionStorage.setItem(KEY, text);
  } catch {}
}
export function readComparePrefill(): string {
  try {
    return sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}
export function clearComparePrefill(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {}
}
