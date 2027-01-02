// 보던 화면 지키기
//  · 다른 창에 다녀올 때: 화면을 다시 그리지 않으므로(main.tsx refresh) 그대로 남음
//  · 같은 창에서 다른 사이트에 갔다 오거나 브라우저가 화면을 다시 열 때: 아래 useKept로 되살림 (창을 닫거나 날이 바뀌면 잊음)
import { useEffect, useRef, useState } from 'react';
import { kstToday } from '../shared/dates';

const KEY = 'gb_keep';
interface Snap {
  day: string;
  hash: string;
  v: Record<string, unknown>;
}
function read(): Snap | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Snap | null;
    return s && s.day === kstToday() && s.hash === location.hash && s.v ? s : null;
  } catch {
    return null;
  }
}
// 처음 열렸을 때 한 번만 되살림 — 메뉴를 눌러 다른 화면으로 가면 평소처럼 기본값으로 시작
let restored: Record<string, unknown> = read()?.v ?? {};
addEventListener('hashchange', () => (restored = {}));

export function useKept<T>(name: string, init: T) {
  const [value, setValue] = useState<T>(() => (name in restored ? (restored[name] as T) : init));
  useEffect(() => {
    delete restored[name];
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ day: kstToday(), hash: location.hash, v: { ...read()?.v, [name]: value } }));
    } catch {
      /* 저장 못 해도 화면은 그대로 씀 */
    }
  }, [name, value]);
  return [value, setValue] as const;
}

/** 화면을 켜 둔 채 날(달)이 바뀌면: 기본값(오늘·이번 달)이던 칸만 새 날로 따라가고, 직접 고른 값은 그대로 둠 */
export function useFollowToday(today: string, set: (f: (v: string) => string) => void, on = true) {
  const prev = useRef(today);
  useEffect(() => {
    const p = prev.current;
    prev.current = today;
    if (on && p !== today) set((v) => (v === p ? today : v));
  }, [today]); // eslint-disable-line react-hooks/exhaustive-deps
}
