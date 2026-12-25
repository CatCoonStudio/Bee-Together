# Bee Together 소개 사이트

- 열기: `index.html`을 더블클릭하면 돼요.
- 글, 색, 이름과 연락처 바꾸기: `content.js` (맨 위 `ME`에 이름, 이메일, 링크를 적으면 맨 아래에 나와요)
- 작업 소개 넣기: `content.js`의 `CASE`에 문제, 맡은 일, 결정을 적으면 영상 아래에 나와요. 비워 두면 숨겨져요.
- 영상 넣기: `assets/video/bee-taxi.mp4`와 `assets/video/poster.jpg`로 저장하면 영상 자리에 나와요.
- 영어판: 오른쪽 위 `EN`을 누르거나 주소 끝에 `?lang=en`을 붙여요. 글은 `content.en.js`, 화면과 영상은 `assets/en/`에 있어요.
- 넘기기: 옆으로 끌기, 트랙패드 옆으로 밀기, 좌우 방향키, 아래 글자와 화살표
- 눌러 보는 설명: 휴대폰 화면을 누르면 그 부분이 떠오르고 설명이 나와요. 글과 자리는 `spots.js`에서 바꿔요. 화면 캡처를 바꿨다면 자리(`box`)도 확인해 주세요.
- 커서 안내: 처음 온 사람에게는 작은 커서가 위에서부터 누를 곳을 한 번씩 짚어요. 한 번 누르면 다시 나오지 않아요.
- 직접 해보기: 웹으로 빌드한 앱(`flutter build web --base-href ./`)을 `app/` 폴더에 넣으면 영상 아래에서 바로 실행돼요. 파일을 더블클릭해서 연 경우에는 실행되지 않고, 인터넷 주소나 `Website` 실행 파일로 열어야 해요.
- 앱 화면 바꾸기: 새 캡처를 폴더에 모으고 `python3 tools/pack_shots.py <폴더> <글꼴.otf>` (영어 화면은 끝에 `en`을 붙여요)

## 쓴 것
- 글꼴: Black Han Sans, Pretendard (둘 다 SIL Open Font License)
- 3D: three.js (MIT)
- 지도: © OpenStreetMap contributors, Overture Maps Foundation

## English
- Open `index.html`, then press `EN` at the top right, or add `?lang=en` to the address.
- Click or tap any part of the phone screen to see what it does. Those texts, Korean and English, are in `spots.js`.
- Edit the rest of the English copy in `content.en.js`. English screens and film are in `assets/en/`.
