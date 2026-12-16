// ============================================================
//  Firebase 설정 — 휴대폰과 진행자 화면을 실시간으로 연결해요.
//  Firebase 콘솔 > 프로젝트 설정 > 내 앱(웹 </>)에서 보이는 값을 아래에 붙여 넣으세요.
//  databaseURL이 비어 있으면 "로컬 모드"(같은 PC 브라우저 안에서만 연동)로 동작해요.
//  ※ 참가자는 조 이름만 입력하고, 개인정보는 저장하지 않아요.
// ============================================================
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyA_bHKR72L6gm4d5wuoZC04YX41D5lTBms",
  authDomain: "edu-privacy.firebaseapp.com",
  databaseURL: "https://edu-privacy-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "edu-privacy",
  storageBucket: "edu-privacy.firebasestorage.app",
  messagingSenderId: "580873820557",
  appId: "1:580873820557:web:5aa210fb0bac82877a05c4",
  gamePath: "escape-room-9a76dd06" // 데이터 위치 (Firebase 규칙의 이름과 같아야 해요)
};
