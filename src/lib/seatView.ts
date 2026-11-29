import { SITE_URL } from '@/lib/links';

// 3D 시야 미리보기가 있는 공연장. 화면은 웹(frontend/public/seat-view)에 있는 것을 그대로 띄운다.
const SEAT_VIEWS: Record<number, string> = {
  184: '/seat-view/hwajeong.html', // 고려대학교 화정체육관
};

export function seatViewUrl(venueId: number): string | null {
  const path = SEAT_VIEWS[venueId];
  return path ? `${SITE_URL}${path}` : null;
}
