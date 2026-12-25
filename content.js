/* 사이트의 글과 색은 모두 이 파일에서 바꿉니다. */

/* 만든 사람 소개. 비워 두면 화면에 나오지 않아요. */
const ME = { name: 'Junho Lee', role: '', email: 'catcoonstudio@gmail.com', link: '' };

/* 지도 데이터 출처. 실제 지도로 캡처했을 때만 적습니다. */
const MAP_CREDIT = '© OpenStreetMap contributors, Overture Maps Foundation';

/* 작업 소개. 채운 항목만 영상 아래에 나오고, 모두 비어 있으면 구역 전체가 나오지 않아요.
   decisions 한 줄 = ['결정', '그렇게 정한 이유와 버린 안'] */
const CASE = {
  problem: '먼 거리를 택시로 가면 요금이 부담돼요. 가는 길이 비슷한 사람끼리 함께 타면 모두가 아낄 수 있다고 생각했어요. 제 수익이 조금 줄더라도, 타는 사람과 기사님 모두에게 도움이 되는 앱을 만들고 싶었어요.',
  role: '기획부터 디자인, 개발까지 혼자 만들었어요.',
  decisions: [
    ['이름은 Bee Together', '‘함께’를 뜻하는 be together에 꿀벌(bee)을 담았어요. 꽃에 벌이 모이듯, 같은 방향으로 가는 사람이 모이길 바랐어요.'],
    ['꾸준히 타면 혜택을', '한 번 아끼고 끝나지 않도록, 꾸준히 이용하는 사람이 혜택을 받게 했어요. 지금 보이는 쿠폰과 결제는 예시 화면이에요.'],
    ['좋았던 사람과 다시', '일정에서 지난 동승을 확인하고, 함께 탔던 사람에게 바로 다시 요청할 수 있게 했어요.'],
  ],
};

/* 넘어가는 화면 한 줄 = 한 장
   word 휴대폰 양옆의 큰 글자(두 글자), shot 휴대폰 화면, bg 배경, ink 글자, tone 큰 글자 색, night 처음부터 밤 화면
   enter 휴대폰이 들어오는 동작: x 옆(화면 폭), y 위(화면 높이), turn 회전(바퀴), tilt 기울기(도), size 처음 크기
   rise 꿀이 올라가는 시점(없으면 2.3). 크면 바닥에 오래 머물러 꿀벌 차가 그 위에 서요
   pieces 휴대폰 앞에 띄우는 그림: [이름, 가로, 세로, 앞뒤, 크기, 기울기] (휴대폰 높이가 1). 눌러서 떠오르는 조각은 spots.js 에 있습니다 */
const SLIDES = [
  { word: '출발', shot: 'home', bg: '#ffc629', ink: '#2b1c00', tone: '#2b1c00',
    title: '혼자\n부담하지 마요', text: '가는 길이 비슷한 사람과 함께 타면, 먼 길 택시비가 한결 가벼워져요.',
    enter: { x: 0, y: -1.05, turn: -.35, tilt: 0, size: 1 },
    pieces: [['bee', .3, -.25, .2, .3, 0]], rise: 4.2 },
  { word: '만남', shot: 'request', bg: '#26735f', ink: '#fff6dc', tone: '#ffedb8',
    title: '같이 갈 사람,\n찾아 드릴게요', text: '몇 명이 탈지, 누구와 타면 편한지만 골라 주세요. 같은 방향 동승자를 찾아 드려요. 나까지 최대 4명이 함께 타요.',
    enter: { x: .5, y: 0, turn: .5, tilt: 0, size: 1 },
    pieces: [] },
  { word: '나눔', shot: 'result', bg: '#ff8a3d', ink: '#2d1000', tone: '#5c2200',
    title: '6,200원\n덜 내요', text: '인천역에서 부평역까지 함께 갔을 때의 예시예요. 함께 탄 구간은 똑같이 부담해요.',
    enter: { x: .3, y: 0, turn: 1, tilt: 0, size: .7 },
    pieces: [] },
  { word: '이동', shot: 'transit', bg: '#8ec5e8', ink: '#0b2536', tone: '#0d3858',
    title: '어디쯤 왔는지\n바로 보여요', text: '기사님이 오는 길을 지도에서 볼 수 있어요. 도착까지 남은 시간도 알려 드려요.',
    enter: { x: .7, y: 0, turn: .06, tilt: 9, size: .94 },
    pieces: [] },
  { word: '대화', shot: 'chat', bg: '#f6b3b8', ink: '#43121c', tone: '#7d2630',
    title: '처음이라도\n괜찮아요', text: '타기 전에 채팅으로 만날 곳을 정해요. 새 경로를 제안하고, 모두 동의하면 택시를 불러요.',
    enter: { x: .12, y: -.9, turn: .08, tilt: -10, size: .9 },
    pieces: [] },
  { word: '일정', shot: 'schedule', bg: '#b9a4ea', ink: '#221042', tone: '#3a2170',
    title: '좋았다면\n다시 함께 타요', text: '지난 일정에서 재요청을 누르면, 함께 탔던 사람에게 다시 요청할 수 있어요.',
    enter: { x: 0, y: 1, turn: -.12, tilt: 5, size: 1 },
    pieces: [] },
];

/* 아래쪽 화면 모음 */
const SCREENS = [
  ['welcome', '시작', '꿀벌 택시가 먼저 인사해요'],
  ['matching', '찾는 중', '같이 갈 사람을 찾고 있어요'],
  ['driver', '기사님 매칭', '아낀 금액과 도착 시간을 알려 드려요'],
  ['chatlist', '채팅 목록', '오고 있는 택시가 지도에 보여요'],
  ['n_transit', '나이트 모드', '밤에는 눈이 편한 어두운 화면'],
  ['profile', '프로필', '자주 쓰는 메뉴를 한곳에 모았어요'],
];
