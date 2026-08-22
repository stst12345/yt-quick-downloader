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

  // Download Helper Function (Supports Cloudflare Pages & Local Server)
  async function triggerDirectDownload(apiUrl, defaultFilename, btnElement, descText) {
    const descEl = btnElement.querySelector('.dl-desc');
    descEl.textContent = '⏳ 고속 다운로드 준비 중...';
    btnElement.style.pointerEvents = 'none';
    btnElement.style.opacity = '0.7';

    try {
      let downloadBlob = null;

      // 1. Check if running on local python server (http://localhost:3000)
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        try {
          const res = await fetch(apiUrl);
          if (res.ok) {
            downloadBlob = await res.blob();
          }
        } catch (e) {
          console.log('Local API unavailable, falling back to CDN proxy...');
        }
      }

      // 2. Cloudflare Pages or Fallback: Fetch directly from high-speed public media API (Cobalt REST API)
      if (!downloadBlob) {
        descEl.textContent = '⚡ 고화질 미디어 처리 중...';
        const isAudio = apiUrl.includes('audio=true');
        
        // Call Cobalt API v10 / json endpoint
        const apiRes = await fetch('https://api.cobalt.tools/api/json', {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            url: currentVideoUrl,
            vQuality: '720',
            isAudioOnly: isAudio,
            filenamePattern: 'basic'
          })
        });

        const data = await apiRes.json();
        
        if (data && data.url) {
          // Fetch the converted media file directly as Blob
          const fileRes = await fetch(data.url);
          downloadBlob = await fileRes.blob();
        } else if (data && data.picker) {
          // If stream picker returned, take first stream
          const streamUrl = data.picker[0].url;
          const fileRes = await fetch(streamUrl);
          downloadBlob = await fileRes.blob();
        } else {
          throw new Error('미디어 다운로드 링크를 추출하지 못했습니다.');
        }
      }

      // 3. Save File to User's PC (Try File System Picker -> Fallback to Blob Auto-Save)
      if ('showSaveFilePicker' in window) {
        try {
          const ext = defaultFilename.split('.').pop();
          const mime = ext === 'mp3' ? 'audio/mpeg' : ext === 'mp4' ? 'video/mp4' : 'image/jpeg';
          
          const handle = await window.showSaveFilePicker({
            suggestedName: defaultFilename,
            types: [{ description: `${ext.toUpperCase()} File`, accept: { [mime]: [`.${ext}`] } }]
          });
          
          const writable = await handle.createWritable();
          await writable.write(downloadBlob);
          await writable.close();
          
          descEl.textContent = '✅ 선택한 폴더에 저장 완료!';
          return;
        } catch (pickerErr) {
          if (pickerErr.name === 'AbortError') {
            descEl.textContent = '⚠️ 저장 취소됨';
            return;
          }
        }
      }

      // Standard Blob Download Trigger
      const blobUrl = window.URL.createObjectURL(downloadBlob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = blobUrl;
      a.download = defaultFilename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(blobUrl);
      document.body.removeChild(a);

      descEl.textContent = '✅ 다운로드 완료!';

    } catch (err) {
      console.error('Direct download error:', err);
      // Emergency Fallback: Open media stream directly in new tab or trigger direct download
      alert('영상 변환 중 일시적인 네트워크 지연이 발생했습니다.\n확인을 누르시면 고속 다운로드 링크로 직접 연결해 드립니다.');
      const directFallbackUrl = `https://cobalt.tools/#${encodeURIComponent(currentVideoUrl)}`;
      window.open(directFallbackUrl, '_blank');
      descEl.textContent = '✅ 고속 링크 연결됨!';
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
