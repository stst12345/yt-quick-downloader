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
    btn720p.querySelector('.dl-desc').textContent = '클릭 시 720p MP4 바로 다운로드';
    btnMp3.querySelector('.dl-desc').textContent = '클릭 시 MP3 음원 바로 다운로드';
    btnThumb.querySelector('.dl-desc').textContent = '클릭 시 HD 썸네일 바로 저장';
  }

  // Download Helper Function (Direct Download via Server API or REST API Blob)
  async function triggerDirectDownload(apiUrl, defaultFilename, btnElement, descText) {
    const descEl = btnElement.querySelector('.dl-desc');
    descEl.textContent = '⏳ 파일 다운로드 중... (잠시만 기다려주세요)';
    btnElement.style.pointerEvents = 'none';
    btnElement.style.opacity = '0.7';

    try {
      // 1. Fetch File Blob
      let response = await fetch(apiUrl);
      
      if (!response.ok) {
        // Fallback: Cobalt REST API
        const cobaltApiRes = await fetch('https://api.cobalt.tools/api/json', {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            url: currentVideoUrl,
            vQuality: '720',
            isAudioOnly: apiUrl.includes('audio=true')
          })
        });
        const cobaltData = await cobaltApiRes.json();
        if (cobaltData && cobaltData.url) {
          response = await fetch(cobaltData.url);
        } else {
          throw new Error('다운로드 링크를 생성할 수 없습니다.');
        }
      }

      const blob = await response.blob();

      // 2. Modern Browsers: Try File System Access API (showSaveFilePicker) for custom folder selection
      if ('showSaveFilePicker' in window) {
        try {
          const extension = defaultFilename.split('.').pop();
          const mimeType = extension === 'mp3' ? 'audio/mpeg' : extension === 'mp4' ? 'video/mp4' : 'image/jpeg';
          
          const handle = await window.showSaveFilePicker({
            suggestedName: defaultFilename,
            types: [{
              description: `${extension.toUpperCase()} File`,
              accept: { [mimeType]: [`.${extension}`] },
            }],
          });
          
          const writable = await handle.createWritable();
          await writable.write(blob);
          await writable.close();
          
          descEl.textContent = '✅ 선택한 폴더에 저장 완료!';
          return;
        } catch (pickerErr) {
          if (pickerErr.name === 'AbortError') {
            descEl.textContent = '⚠️ 저장 취소됨';
            return;
          }
          // Fallback to standard browser download trigger
        }
      }

      // 3. Fallback: Standard browser download trigger (respects browser's "Ask where to save" setting)
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = downloadUrl;
      a.download = defaultFilename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(downloadUrl);
      document.body.removeChild(a);

      descEl.textContent = '✅ 다운로드 완료!';
    } catch (err) {
      console.error('Download error:', err);
      const directApiUrl = `/api/download?${apiUrl.split('?')[1]}`;
      window.location.href = directApiUrl;
      descEl.textContent = '✅ 다운로드가 시작되었습니다!';
    } finally {
      setTimeout(() => {
        btnElement.style.pointerEvents = 'auto';
        btnElement.style.opacity = '1';
        descEl.textContent = descText;
      }, 3000);
    }
  }

  // 1. MP4 720p Download — 바로 내 서버/브라우저에서 직접 다운로드
  btn720p.addEventListener('click', (e) => {
    e.preventDefault();
    if (!currentVideoUrl) return;
    const downloadApi = `/api/download?url=${encodeURIComponent(currentVideoUrl)}&quality=720p&format=mp4&audio=false`;
    const filename = `youtube_${currentVideoId}_720p.mp4`;
    triggerDirectDownload(downloadApi, filename, btn720p, '✅ 720p MP4 다운로드 완료!');
  });

  // 2. MP3 Download — 바로 내 서버/브라우저에서 직접 음원 다운로드
  btnMp3.addEventListener('click', (e) => {
    e.preventDefault();
    if (!currentVideoUrl) return;
    const downloadApi = `/api/download?url=${encodeURIComponent(currentVideoUrl)}&quality=320&format=mp3&audio=true`;
    const filename = `youtube_${currentVideoId}.mp3`;
    triggerDirectDownload(downloadApi, filename, btnMp3, '✅ MP3 음원 다운로드 완료!');
  });

  // 3. HD Thumbnail Save — 바로 내 브라우저에서 이미지 강제 저장
  btnThumb.addEventListener('click', async (e) => {
    e.preventDefault();
    if (!currentVideoId) return;
    const maxResUrl = `https://img.youtube.com/vi/${currentVideoId}/maxresdefault.jpg`;
    const descEl = btnThumb.querySelector('.dl-desc');
    
    try {
      descEl.textContent = '⏳ 이미지 다운로드 중...';
      const res = await fetch(maxResUrl);
      const blob = await res.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `youtube_thumbnail_${currentVideoId}.jpg`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(downloadUrl);
      document.body.removeChild(a);
      descEl.textContent = '✅ 썸네일 이미지 저장 완료!';
    } catch (err) {
      window.open(maxResUrl, '_blank', 'noopener,noreferrer');
      descEl.textContent = '✅ 새 탭에서 우클릭 후 저장!';
    }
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
