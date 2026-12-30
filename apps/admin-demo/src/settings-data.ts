// 상점 설정의 모양과 처음 값 — 설정 화면은 처음 열 때 받으므로 앱이 쓰는 값은 여기에 둔다

export interface StoreSettings {
  name: string;
  email: string;
  currency: string;
  lowStock: string;
  orderEmails: string;
  /** 달마다 매출 목표 (달러, 정수 문자열) — 개요의 Meter 가 쓴다 */
  goal: string;
}

export const DEFAULT_SETTINGS: StoreSettings = {
  name: "Larkspur Goods",
  email: "hello@larkspur.example",
  currency: "USD",
  lowStock: "5",
  orderEmails: "digest",
  goal: "15000",
};
