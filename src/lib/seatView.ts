import { SITE_URL } from '@/lib/links';

// 3D 시야 미리보기가 있는 공연장(이름 기준). 화면은 웹(frontend/public/seat-view)에 있는 것을 그대로 띄운다.
const SEAT_VIEWS: Record<string, string> = {
  '고려대학교 화정체육관': '/seat-view/hwajeong.html',
  '올림픽공원 올림픽홀': '/seat-view/olympic-hall.html',
};

export function seatViewUrl(venueName: string): string | null {
  const path = SEAT_VIEWS[venueName];
  return path ? `${SITE_URL}${path}` : null;
}
