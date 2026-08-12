document.addEventListener('DOMContentLoaded', () => {
  const ytUrlInput = document.getElementById('ytUrlInput');
  const parseBtn = document.getElementById('parseBtn');
  const resultSection = document.getElementById('resultSection');
  
  const thumbnailImg = document.getElementById('thumbnailImg');
  const durationBadge = document.getElementById('durationBadge');
  const videoTitle = document.getElementById('videoTitle');
  const videoAuthor = document.getElementById('videoAuthor');
  const videoIdTag = document.getElementById('videoIdTag');
  
  const btn720p = document.getElementById('btn720p');
  const btnMp3 = document.getElementById('btnMp3');
  const btnThumb = document.getElementById('btnThumb');
  
  const pillBtns = document.querySelectorAll('.pill-btn');

  let currentVideoId = '';
  let currentVideoUrl = '';

  // YouTube Video ID Extractor Helper
  function extractVideoId(url) {
    const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  }

  // Parse Action
  function processYoutubeUrl(rawUrl) {
    const url = rawUrl.trim();
    if (!url) {
      alert('유튜브 영상 주소를 입력해 주세요!');
      ytUrlInput.focus();
      return;
    }

    const videoId = extractVideoId(url);
    if (!videoId) {
      alert('올바른 유튜브 영상 URL 형식이 아닙니다.\n예시: https://youtu.be/E7FVwNtKybw');
      return;
    }

    currentVideoId = videoId;
    currentVideoUrl = `https://www.youtube.com/watch?v=${videoId}`;

    // High Resolution Thumbnail URL
    const maxResThumb = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    const hqThumb = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

    // Update UI elements
    thumbnailImg.src = maxResThumb;
    thumbnailImg.onerror = () => {
      thumbnailImg.src = hqThumb;
    };

    durationBadge.textContent = '✅ 분석 완료';
    videoTitle.textContent = `유튜브 영상 (ID: ${videoId})`;
    videoAuthor.textContent = '📺 YouTube Video';
    videoIdTag.textContent = `🆔 ${videoId}`;

    resetButtonStates();

    // Show Result Section with smooth animation
    resultSection.classList.remove('hidden');
    setTimeout(() => {
      resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
  }

  function resetButtonStates() {
    btn720p.querySelector('.dl-desc').textContent = '클릭하면 cobalt.tools에서 720p 다운로드';
    btnMp3.querySelector('.dl-desc').textContent = '클릭하면 cobalt.tools에서 MP3 다운로드';
    btnThumb.querySelector('.dl-desc').textContent = '클릭하면 HD 썸네일 새 탭에서 열기';
  }

  // 1. MP4 720p Download — cobalt.tools로 연결 (서버리스 방식)
  btn720p.addEventListener('click', (e) => {
    e.preventDefault();
    if (!currentVideoUrl) return;
    // cobalt.tools: 팝업 없는 오픈소스 미디어 다운로드 서비스
    const cobaltUrl = `https://cobalt.tools/#${encodeURIComponent(currentVideoUrl)}`;
    window.open(cobaltUrl, '_blank', 'noopener,noreferrer');
    btn720p.querySelector('.dl-desc').textContent = '✅ cobalt.tools에서 계속하세요!';
  });

  // 2. MP3 Download — cobalt.tools로 연결 (서버리스 방식)
  btnMp3.addEventListener('click', (e) => {
    e.preventDefault();
    if (!currentVideoUrl) return;
    const cobaltUrl = `https://cobalt.tools/#${encodeURIComponent(currentVideoUrl)}`;
    window.open(cobaltUrl, '_blank', 'noopener,noreferrer');
    btnMp3.querySelector('.dl-desc').textContent = '✅ cobalt.tools에서 MP3 선택하세요!';
  });

  // 3. HD Thumbnail Save — 새 탭에서 직접 열기
  btnThumb.addEventListener('click', (e) => {
    e.preventDefault();
    if (!currentVideoId) return;
    const maxResUrl = `https://img.youtube.com/vi/${currentVideoId}/maxresdefault.jpg`;
    window.open(maxResUrl, '_blank', 'noopener,noreferrer');
    btnThumb.querySelector('.dl-desc').textContent = '✅ 새 탭에서 이미지 우클릭 → 저장!';
  });

  // Event Listeners
  parseBtn.addEventListener('click', () => {
    processYoutubeUrl(ytUrlInput.value);
  });

  ytUrlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      processYoutubeUrl(ytUrlInput.value);
    }
  });

  pillBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const sampleUrl = btn.getAttribute('data-url');
      ytUrlInput.value = sampleUrl;
      processYoutubeUrl(sampleUrl);
    });
  });
});
