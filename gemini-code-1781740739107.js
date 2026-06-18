// LocalStorage에서 데이터를 가져오거나 빈 배열로 초기화
let schedules = JSON.parse(localStorage.getItem('schedules')) || [];

// 페이지가 로드되었을 때 기존 리스트 렌더링 및 실시간 타이머 시작
window.onload = function() {
    renderSchedules();
    updateNowBar();
    // 1초마다 실시간으로 Now Bar 상태 체크 및 업데이트
    setInterval(updateNowBar, 1000);
};

// 새로운 일정을 등록하는 함수
function addSchedule() {
    const titleInput = document.getElementById('title');
    const startTimeInput = document.getElementById('startTime');
    const endTimeInput = document.getElementById('endTime');

    const title = titleInput.value.trim();
    const startTime = startTimeInput.value;
    const endTime = endTimeInput.value;

    if (!title || !startTime || !endTime) {
        alert('일정 이름과 시간을 모두 입력해 주세요!');
        return;
    }

    if (startTime >= endTime) {
        alert('종료 시간은 시작 시간보다 늦어야 합니다.');
        return;
    }

    // 객체 추가 및 정렬 (시작 시간 순으로 배열 정렬)
    schedules.push({ title, startTime, endTime });
    schedules.sort((a, b) => a.startTime.localeCompare(b.startTime));
    
    // 로컬 스토리지 저장 및 갱신
    localStorage.setItem('schedules', JSON.stringify(schedules));
    
    renderSchedules();
    updateNowBar();

    // 입력 폼 초기화
    titleInput.value = '';
    startTimeInput.value = '';
    endTimeInput.value = '';
}

// 화면에 일정 리스트를 그려주는 함수
function renderSchedules() {
    const list = document.getElementById('scheduleList');
    if (schedules.length === 0) {
        list.innerHTML = `<li style="text-align:center; color:#6e6e73; padding:20px 0; font-size:0.85rem;">등록된 일정이 없습니다.</li>`;
        return;
    }

    list.innerHTML = schedules.map((s, index) => `
        <li class="schedule-item">
            <span class="item-title">${s.title}</span>
            <span class="item-time">${s.startTime} ~ ${s.endTime}</span>
        </li>
    `).join('');
}

// 현재 시간과 타겟 시간(HH:MM)의 차이를 '분' 단위로 리턴하는 함수
function getMinuteDiff(timeStr) {
    const now = new Date();
    const [hours, minutes] = timeStr.split(':').map(Number);
    
    const target = new Date();
    target.setHours(hours, minutes, 0, 0);
    
    // 밀리초 차이를 분 단위로 환산
    return Math.floor((target - now) / 60000);
}

// 핵심 로직: 갤럭시 Now Bar 컴포넌트 제어
function updateNowBar() {
    const nowBar = document.getElementById('now-bar');
    const nowBarText = document.getElementById('now-bar-text');
    const nowBarIcon = document.getElementById('now-bar-icon');
    
    let activeText = "";
    let statusIcon = "⏳";

    // 등록된 일정 리스트를 돌면서 현재 노출해야 할 알림이 있는지 체크
    for (let s of schedules) {
        const startDiff = getMinuteDiff(s.startTime); // 시작까지 남은 시간 (분)
        const endDiff = getMinuteDiff(s.endTime);     // 종료까지 남은 시간 (분)

        // 1 상태: 시작하기 20분 전 ~ 시작 직전 (startDiff가 20 이하이고 0 초과일 때)
        if (startDiff <= 20 && startDiff > 0) {
            statusIcon = "🔔";
            activeText = `${s.title} 시작 ${startDiff}분 전`;
            break; // 우선순위가 높은 알림을 찾았으므로 루프 탈출
        } 
        
        // 2 상태: 현재 일정 진행 중 (시작 시간이 지났고, 종료 시간은 안 지났을 때)
        else if (startDiff <= 0 && endDiff > 0) {
            statusIcon = "🔥";
            activeText = `${s.title} 종료까지 ${endDiff}분 남음`;
            break;
        }
    }

    // 알림 대상 문구가 매칭되었다면 Now Bar 표시, 없으면 숨김
    if (activeText) {
        nowBarText.innerText = activeText;
        nowBarIcon.innerText = statusIcon;
        nowBar.classList.add('active');
    } else {
        nowBar.classList.remove('active');
    }
}