# ⚡ YT QuickSnap - 수익형 유튜브 미디어 분석 & 다운로더 웹앱

ytdown.to 웹사이트를 벤치마킹하여 팝업 낚시 광고를 제거하고 구글 애드센스 및 쿠팡 파트너스 수익화에 최적화된 반응형 웹 애플리케이션입니다.

---

## 📌 주요 특징 및 디벨롭 포인트

1. **클린 사용자 경험(Clean UX)**:
   - 낚시성 악성 팝업 차단
   - 썸네일 고화질 추출, 720p/1080p, MP3 음원 딥링크 지원
2. **구글 애드센스 수익 최적화**:
   - 상단 헤더, 결과 본문 중간, 하단 반응형 광고 슬롯 자동 배치
3. **쿠팡 파트너스 수익 연동**:
   - 유튜브 시청/제작 필수 추천 템 큐레이션 및 수수료 필수 고지문 포함
4. **Cloudflare Pages 즉시 배포 가능**:
   - 순수 HTML/CSS/JS 정적 파일 구조로 빌드 과정 없이 바로 배포 가능

---

## 🚀 Cloudflare Pages 배포 방법 (GitHub 연동)

### 1단계: Git 저장소 초기화 및 GitHub Push
터미널에서 아래 명령어를 순서대로 실행하세요:

```bash
cd "e:\나만의 AI 구축\yt-quick-downloader"
git init
git add .
git commit -m "Feat: Initial release of YT QuickSnap"
git branch -M main
git remote add origin https://github.com/사용자이름/저장소이름.git
git push -u origin main
```

### 2단계: Cloudflare Pages 연결
1. [Cloudflare 대시보드](https://dash.cloudflare.com/)에 로그인합니다.
2. 좌측 메뉴에서 **Workers & Pages** -> **Create application** -> **Pages** 탭 선택.
3. **Connect to Git** 클릭 후 생성한 GitHub 저장소를 선택합니다.
4. **Build settings**:
   - **Framework preset**: `None`
   - **Build command**: (비워둠)
   - **Build output directory**: `/` (기본값)
5. **Save and Deploy** 버튼을 누르면 약 10초 만에 글로벌 CDN으로 배포 완료됩니다!

---

## 💰 애드센스 및 쿠팡 파트너스 코드 교체 방법

- **구글 애드센스**: `index.html` 파일 내 `ca-pub-YOUR_ADSENSE_ID`를 본인의 애드센스 게시자 ID로 변경하세요.
- **쿠팡 파트너스**: `index.html` 파일 내 `https://link.coupang.com/a/YOUR_COUPANG_LINK`를 본인의 파트너스 링크로 교체하세요.
