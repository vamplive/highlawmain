# 소셜 피드 API 신규 구현 (네이버 블로그 / 유튜브 / 인스타그램)

날짜: 2026-12-01
요청자: 운영자
배경: 홈페이지 "하이로 소식" 섹션에서 네이버 블로그·유튜브·인스타그램 탭이 "페이지를 찾을 수 없습니다"로 표시됨. 프론트엔드(HomeNewsSection.jsx)가 `/api/social/*` 엔드포인트를 호출하지만 백엔드에 해당 라우트가 존재하지 않았음.

## 변경 파일
- `backend/routes/social.js` — 신규 생성. 네이버 블로그 RSS, 유튜브 RSS 파싱 + 이미지 프록시
- `backend/index.js` — `/api/social` 라우트 등록 추가

## 구현 상세
- **네이버 블로그**: `rss.blog.naver.com/highlaw.xml` RSS 파싱 (최대 10건)
- **유튜브**: 채널 핸들(@하이로스튜디오)에서 channelId 추출 후 RSS 파싱
- **인스타그램**: 공식 API 토큰 미설정 시 빈 배열 반환 (추후 Basic Display API 연동 가능)
- **이미지 프록시**: `/api/social/img-proxy?url=...` — 네이버 CDN 핫링크 차단 우회, SSRF 방지를 위해 허용 도메인 화이트리스트 적용
- 10분 메모리 캐시 적용 (외부 API 부하 방지)

## 검증 절차
- 서버 배포 후 `curl https://highlaw.co.kr/api/social/naver-blog` 으로 JSON 응답 확인
- 홈페이지 소식 섹션에서 네이버/유튜브 탭 클릭 시 게시물 카드 표시 확인

## 향후 개선
- 인스타그램 Basic Display API 토큰 발급 후 연동
- 관리자 페이지에서 소셜 계정 ID 설정 가능하도록 site-settings 연동
