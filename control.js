// 제어 요소들
const drawButton = document.getElementById('draw-button');
const resetButton = document.getElementById('reset-button');
const ticketInput = document.getElementById('ticket-number');
const rankSelector = document.getElementById('prize-rank');
const titleInput = document.getElementById('display-title');
const themeSelector = document.getElementById('display-theme');
const shapeSelector = document.getElementById('number-shape');
const addModeCheckbox = document.getElementById('add-mode-checkbox'); // ⭐ 체크박스 요소 추가

// '추첨!' 버튼 클릭 이벤트
drawButton.addEventListener('click', () => {
    const inputText = ticketInput.value;
    if (inputText.trim() === '') {
        alert('당첨 번호를 입력해주세요!');
        return;
    }

    // 모든 제어 값을 객체에 담기
    const data = {
        numbers: inputText.split(',').map(num => num.trim()).filter(num => num),
        rank: rankSelector.value,
        title: titleInput.value,
        theme: themeSelector.value,
        shape: shapeSelector.value,
        isAdditive: addModeCheckbox.checked, // ⭐ 체크박스 상태 추가
        id: new Date().getTime()
    };

    localStorage.setItem('luckyNumbers', JSON.stringify(data));
    ticketInput.value = ''; // 번호 입력창만 비우기
});

// '리셋' 버튼 클릭 이벤트
resetButton.addEventListener('click', () => {
    // 리셋 시에도 현재 설정값을 반영하여 화면을 정리
    const data = {
        numbers: [],
        title: titleInput.value,
        theme: themeSelector.value,
        shape: shapeSelector.value,
        isAdditive: false, // 리셋 시에는 추가 모드 해제
        id: new Date().getTime()
    };
    localStorage.setItem('luckyNumbers', JSON.stringify(data));
});

// Enter 키로 추첨 실행
ticketInput.addEventListener('keyup', (event) => {
    if (event.key === 'Enter') {
        drawButton.click();
    }
});