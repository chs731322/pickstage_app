import { SITE_URL } from '@/lib/links';

// 3D 시야 미리보기가 있는 공연장(이름 기준). 화면은 웹(frontend/public/seat-view)에 있는 것을 그대로 띄운다.
const SEAT_VIEWS: Record<string, string> = {
  '고려대학교 화정체육관': '/seat-view/hwajeong.html',
  '올림픽공원 올림픽홀': '/seat-view/olympic-hall.html',
  'KSPO DOME': '/seat-view/kspo-dome.html',
  '롤링홀': '/seat-view/rollinghall.html',
  'KT&G 상상마당 라이브홀': '/seat-view/sangsang.html',
  '벡스코 오디토리움': '/seat-view/bexco-auditorium.html',
  // 공식 이름은 '우리WON뱅킹홀'로 바뀌었다. DB 이름을 바꿔도 뜨도록 둘 다 둔다
  '블루스퀘어 마스터카드홀': '/seat-view/bluesquare.html',
  '블루스퀘어 우리WON뱅킹홀': '/seat-view/bluesquare.html',
  '문화비축기지': '/seat-view/culture-tank.html',
  '송도달빛축제공원': '/seat-view/moonlight-park.html',
  '킨텍스': '/seat-view/kintex.html',
  '킨텍스 제2전시장': '/seat-view/kintex.html',
  '킨텍스 7·8·9홀': '/seat-view/kintex.html',
  '예스24 원더로크홀': '/seat-view/wanderloch.html',
  'KT&G 상상마당 부산': '/seat-view/sangsang-busan.html',
  '현대카드 언더스테이지': '/seat-view/understage.html',
  '무신사 개러지': '/seat-view/musinsa-garage.html',
  '연세대학교 대강당': '/seat-view/yonsei.html',
  '마포아트센터': '/seat-view/mapo.html',
  'KBS 아레나': '/seat-view/kbs-arena.html',
  '예스24 라이브홀': '/seat-view/yes24-livehall.html',
};

export function seatViewUrl(venueName: string): string | null {
  const path = SEAT_VIEWS[venueName];
  return path ? `${SITE_URL}${path}` : null;
}
