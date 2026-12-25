/* 영어판의 글. content.js 와 같은 순서와 이름입니다. 여기 없는 항목은 content.js 의 값을 그대로 씁니다. */
const EN = {
  MAP_CREDIT: '© OpenStreetMap contributors',
  CASE: {
    problem: 'Long taxi rides get expensive. I thought people heading the same way could share one and everyone would save. Even if I earn a little less, I wanted to make an app that helps both the people who ride and the people who work.',
    role: 'I made it on my own, from planning and design to development.',
    decisions: [
      ['The name, Bee Together', '“Be together”, with a bee in it. Like bees gathering on a flower, I hoped people going the same way would gather here.'],
      ['Ride often, get rewards', 'Saving shouldn’t stop after one ride, so people who keep riding get rewards too. The coupons and payments you see now are sample screens.'],
      ['Good rides, again', 'In Trips you can look back at a past ride and send a new request straight to the person you rode with.'],
    ],
  },
  /* word 는 휴대폰 왼쪽과 오른쪽에 서는 낱말 */
  SLIDES: [
    { word: ['HOP', 'IN'], title: 'Don’t carry it\nalone.', text: 'Share the ride with someone heading your way, and a long taxi fare feels much lighter.' },
    { word: ['MEET', 'UP'], title: 'Let’s find you\ncompany.', text: 'Just choose how many ride and who you’re comfortable with. We’ll find co-riders going your way. Up to 4, including you.' },
    { word: ['PAY', 'LESS'], title: 'Pay ₩6,200\nless.', text: 'A sample ride from Incheon Station to Bupyeong Station. The part you share is split evenly.' },
    { word: ['RIDE', 'ON'], title: 'See how close\nit is.', text: 'Watch your driver approach on the map, with the time left until you arrive.' },
    { word: ['SAY', 'HI'], title: 'First time?\nNo worries.', text: 'Agree where to meet in chat. Suggest a new route, and call the taxi once everyone agrees.' },
    { word: ['ONE', 'MORE'], title: 'Good ride?\nShare it again.', text: 'Tap Ride again on a past trip to ask the same person once more.' },
  ],
  SCREENS: [
    ['welcome', 'Welcome', 'The bee taxi introduces the app'],
    ['matching', 'Searching', 'Waiting for someone going your way'],
    ['driver', 'Driver found', 'Shows what you saved and when it arrives'],
    ['chatlist', 'Chats', 'The taxi on its way, right on the map'],
    ['n_transit', 'Night mode', 'At night, even the map goes dark'],
    ['profile', 'Profile', 'Everything you use often in one place'],
  ],
};

/* 화면 곳곳의 짧은 글 [한국어, 영어] */
const UI = {
  title: ['Bee Together 앱 소개', 'Bee Together, a shared taxi app'],
  description: ['같은 방향으로 가는 사람과 택시를 함께 타는 앱, Bee Together', 'Bee Together, an app for sharing a taxi with people going your way'],
  video: ['영상', 'Video'], screens: ['화면', 'Screens'], day: ['낮', 'Day'], night: ['밤', 'Night'],
  videoTitle: ['어떻게 함께 타는지 볼래요?', 'See how a shared ride works'],
  videoText: ['목적지를 정하고, 함께 타고, 좋았던 사람과 다시 타기까지. 실제 앱 화면으로 담았어요.', 'Set a destination, share the ride, and ride with a good co-rider again. All shown in the app.'],
  caseTitle: ['이렇게 풀었어요', 'How I worked it out'], moreTitle: ['더 구경해 볼래요?', 'Want to see more?'],
  problem: ['문제', 'Problem'], role: ['맡은 일', 'Role'], decisions: ['결정', 'Decisions'],
  note: ['화면 속 사람 이름, 요금, 평점, 차량 번호는 시연용 예시예요.', 'Names, fares, ratings and plate numbers on the screens are samples for this demo.'],
  map: [' 지도 ', ' Map '], shotAlt: ['{} 화면', '{} screen'],
  tryNav: ['직접 해보기', 'Try it'], tryTitle: ['직접 해보세요', 'Try it yourself'],
  tryText: ['설치 없이 이 화면에서 앱을 바로 눌러 볼 수 있어요.', 'Use the app right here. Nothing to install.'],
  try1: ['목적지를 검색해요', 'Search for a destination'], try2: ['함께 타기를 요청해요', 'Request a shared ride'],
  try3: ['인원과 선호 성별을 고르고 동승자를 찾아요', 'Pick group size and gender, then find co-riders'], try4: ['수락하고 택시가 오는 걸 지켜봐요', 'Accept and watch your taxi arrive'],
  tryNote: ['체험판이에요. 실제 택시를 부르거나 결제하지 않아요. 본인 인증 화면은 아무 방식이나 누르면 정보 입력 없이 넘어가요.', 'This is a demo. No real taxi is called and nothing is charged. On the verification screen, tap any option to continue without entering anything.'],
  tryStart: ['체험 시작', 'Start the demo'], tryAgain: ['처음부터 다시', 'Start over'], tryFull: ['새 창에서 크게 열기', 'Open full size'],
  tryWait: ['앱을 불러오는 중이에요…', 'Loading the app…'],
  tryNone: ['이 미리보기에는 앱이 들어 있지 않아요. 내려받은 묶음의 Website 파일로 열면 바로 해볼 수 있어요.', 'The app isn’t part of this preview. Open the site with the Website file from the download to try it.'],
  hint: ['궁금한 곳을 콕 눌러 보세요', 'Curious? Tap it'], tipNext: ['다음', 'Next'], tipDone: ['닫기', 'Close'], aSpots: ['화면 속 기능 설명', 'What each part does'],
  aNav: ['페이지 안', 'On this page'], aMode: ['앱 화면 모드', 'App screen mode'], aTop: ['Bee Together 대표 화면', 'Bee Together highlights'], aSlide: ['슬라이드', 'carousel'],
  aPrev: ['이전 화면', 'Previous screen'], aNext: ['다음 화면', 'Next screen'], aLeft: ['왼쪽으로', 'Scroll left'], aRight: ['오른쪽으로', 'Scroll right'], aRail: ['앱 화면 모음', 'App screens'],
};
