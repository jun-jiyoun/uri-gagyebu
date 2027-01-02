// 결산 표의 머리줄(카테고리·예산·실제·잔액·달성률)이 스크롤을 따라 위쪽 메뉴 아래에 붙어 있게 한다.
// 표가 상자 안에 다 들어가면 CSS sticky(.fits), 옆으로 밀어 보는 좁은 화면이면 머리줄을 직접 내려 준다.
import { useEffect } from 'react';

function place() {
  const barH = document.querySelector<HTMLElement>('header.top')?.offsetHeight ?? 0;
  document.documentElement.style.setProperty('--toph', `${barH}px`);
  document.querySelectorAll<HTMLTableElement>('.tablewrap > table.list.review').forEach((t) => {
    const wrap = t.parentElement!;
    const head = t.tHead;
    if (!head) return;
    const fits = t.offsetWidth <= wrap.clientWidth + 1 && window.innerWidth > 700;
    wrap.classList.toggle('fits', fits);
    const r = t.getBoundingClientRect();
    const y = fits ? 0 : Math.max(0, Math.min(barH - r.top, r.height - head.offsetHeight - 40));
    const move = y > 0 ? `translateY(${y}px)` : '';
    for (const th of Array.from(head.rows[0].cells)) if (th.style.transform !== move) th.style.transform = move;
  });
}

export function useStickyHead() {
  useEffect(place); // 탭을 바꾸거나 줄을 펼친 뒤에도 다시 맞춤
  useEffect(() => {
    window.addEventListener('scroll', place, { passive: true });
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place);
      window.removeEventListener('resize', place);
    };
  }, []);
}
