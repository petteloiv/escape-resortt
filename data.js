// ============================================================
//  방탈출 데이터 — 내용은 이 파일만 고치면 됩니다.
//  - 기준 문서: "방탈출 문제·내용 확정안" (방 1 프런트 · 2 백오피스 · 3 CCTV 관제실)
//  - 좌표(x, y, w, h)는 장면 이미지 기준 퍼센트(%)입니다.
//    진행자 화면 오른쪽 아래 톱니 → [좌표 찍기]로 위치를 찍으면 값이 복사됩니다.
//  - skin: paper(종이) / monitor(모니터) / sign(안내판) / box(서류함)
//  - entries: 확대했을 때 보이는 항목. bad: true = 위반 항목
//  - label: 정답 공개 때 진행자 화면에 보이는 이름 (참가자에게는 O만 보여요)
//  - zoom: 확대했을 때 위에 보이는 사진 (없으면 종이·모니터 모양으로 표시)
// ============================================================
// 그림 위치: images 폴더
const IMG = "images/";
const PROP = "images/";

window.GAME = {
  title: "개인정보 개선항목 찾기",
  wrongLimit: 3,             // X가 이만큼 쌓이면 잠금
  lockSeconds: 10,           // 잠금 시간(초)
  startImage: IMG + "1070861035_22cb68787d9b4c4597a9056c7be3b7f1.jpg",

  rooms: [
    {
      id: "r1", type: "find", no: 1, name: "프런트", theme: "",
      world: { size: [820, 820], start: [0, 270, 0],
        wall: IMG + "1087209645_213b6682608d454db076552b8ba3faa9.jpg", floor: IMG + "1087209694_08879b27665f4a48af5036aea75834d8.jpg",
        props: [
          { label: "키 보관 선반", img: PROP + "d-keyshelf.jpg", x: 0, z: -385, w: 360, h: 270, face: 0 },
          { label: "체크인 키오스크", img: PROP + "d-kiosk.jpg", x: -271, z: -295, w: 90, h: 180 },
          { label: "크리스마스 트리", img: PROP + "d-tree.jpg", x: 312, z: -320, w: 180, h: 240 },
          { label: "로비 라운지", img: PROP + "d-lounge.jpg", x: -271, z: 115, w: 300, h: 168, face: 90 },
          { label: "짐 카트", img: PROP + "d-cart.jpg", x: 320, z: 107, w: 130, h: 175 },
          { label: "화분과 브로셔", img: PROP + "d-plant.jpg", x: -353, z: -82, w: 120, h: 160 },
          { label: "램프와 웰컴 사인", img: PROP + "d-lamp.jpg", x: 361, z: -49, w: 110, h: 150 },
          { label: "프런트 데스크", img: PROP + "1087214479_57a4b887949343c5a109106bc697fb9c.jpg", x: 0, z: -271, w: 400, h: 225, face: 0 },
          { item: "monitor", label: "프런트 모니터", img: PROP + "1087209896_95bd27a357ae4f679e092a5eab606b11.jpg", x: -74, z: -246, y: 92, w: 85, h: 85 },
          { item: "entrybox", label: "이벤트 응모함", img: PROP + "1087209828_2429d5d5828545289c9740f99537b9aa.jpg", x: 82, z: -246, y: 92, w: 75, h: 75 },
          { item: "log", label: "파기 관리대장", img: PROP + "1087210012_cd67ae0034634d358b890e9ed8cd850e.jpg", x: 205, z: -189, w: 95, h: 105 },
          { item: "bin", label: "일반 쓰레기통", img: PROP + "1087209947_7f18bb09fb3940ea9183e561559838ee.jpg", x: -180, z: -189, w: 80, h: 80 }
        ] },
      image: IMG + "1087142250_92b4750562e144c299b507a087fed17c.jpg",
      items: [
        { id: "entrybox", name: "이벤트 응모함", zoom: IMG + "1087167978_c0b0b13540a84dcd85ba6120f5c50d57.jpg", skin: "paper", x: 58, y: 50, w: 9, h: 12,
          entries: [
            { text: "응모 시 이름·연락처 기재 (당첨 안내용)", bad: false },
            { text: "응모함은 잠금 상태로 프런트 안쪽에 보관", bad: false },
            { text: "응모권에 수집·이용 목적과 보유기간 안내 문구 인쇄", bad: false },
            { text: "응모자 전원 주민등록번호 기재 (제세공과금 처리용)", bad: true,
              label: "응모자 전원 주민번호 수집",
              why: "제세공과금 처리가 필요한 당첨자에게만, 당첨 확정 후에 받아요." }
          ] },
        { id: "monitor", name: "프런트 모니터", zoom: IMG + "1087168029_748c01e5cecb44809dd282ae5b89dc27.jpg", skin: "monitor", x: 40, y: 38, w: 12, h: 14,
          entries: [
            { text: "투숙객 성명 · 객실번호 · 체크아웃 일자 (리스트성은 마스킹)", bad: false },
            { text: "자리 비우면 5분 뒤 화면 잠금 설정", bad: false },
            { text: "고객 조회는 프런트 직원 개인 계정으로만 로그인", bad: false },
            { text: "모니터가 고객 쪽에서 보이지 않게 각도 조정", bad: false }
          ] },
        { id: "bin", name: "일반 쓰레기통", zoom: IMG + "1087168075_7ca3e14da1d647448b971fcdb2308930.jpg", skin: "box", x: 30, y: 70, w: 8, h: 14,
          entries: [
            { text: "예약 확인서를 그대로 버림", bad: true, label: "서류를 일반 쓰레기로 배출",
              why: "종이 문서는 파쇄하거나 소각해서 복원할 수 없게 해요." },
            { text: "빈 음료컵과 과자 포장지", bad: false },
            { text: "다 쓴 볼펜과 빈 포스트잇", bad: false },
            { text: "파쇄기로 잘게 자른 종이 조각", bad: false }
          ] },
        { id: "log", name: "파기 관리대장", zoom: IMG + "1087168132_8fada44ee0de495a9332b9c66a40c81e.jpg", skin: "paper", x: 70, y: 55, w: 10, h: 12,
          entries: [
            { text: "보유기간 지난 고객 정보: 내년에 한꺼번에 파기 예정", bad: true, label: "파기 지연",
              why: "보유기간이 끝나거나 목적을 달성하면 지체 없이 파기해요." },
            { text: "지난달 파기 기록: 일시·대상·방법·확인자 서명 기재", bad: false },
            { text: "파기 방법: 종이는 파쇄, 전자파일은 완전삭제", bad: false },
            { text: "파기 관리대장은 잠금 서랍에 보관", bad: false }
          ] }
      ]
    },
    {
      id: "r2", type: "find", no: 2, name: "백오피스", theme: "저장·관리",
      world: { size: [820, 820], start: [0, 270, 0],
        wall: IMG + "1087210066_3373cf2d7d334a71ac1b7df8ba15a31c.jpg", floor: IMG + "1087214538_50097a7d673f4425a3d353b2c212c6d9.jpg",
        props: [
          { label: "책장", img: PROP + "d-bookshelf.jpg", x: -271, z: -377, w: 170, h: 230, face: 0 },
          { label: "복합기", img: PROP + "d-printer.jpg", x: 353, z: -49, w: 120, h: 165 },
          { label: "정수기와 옷걸이", img: PROP + "d-cooler.jpg", x: -361, z: 131, w: 140, h: 190 },
          { label: "업무 책상", img: PROP + "d-desk2.jpg", x: 246, z: 139, w: 240, h: 180, face: -90 },
          { item: "cabinet", label: "서류 보관함", img: PROP + "1087214620_e91458fb440544aab1e57dfbce04da96.jpg", x: 262, z: -271, w: 160, h: 215 },
          { item: "contract", label: "책상 위 서류", img: PROP + "1087214674_54302aa42ecb407b8f305614ff8e1ede.jpg", x: -33, z: -295, w: 230, h: 172, face: 0 },
          { item: "pc", label: "자리 비운 PC", img: PROP + "1087214745_cd116b017f624192975237a396a6af74.jpg", x: -246, z: -123, w: 240, h: 180 },
          { item: "locked", label: "잠긴 캐비닛", img: PROP + "d-cabinet.jpg", x: -330, z: 300, w: 130, h: 175 },
          { item: "account", label: "계정 메모", note: "ID\nteam01", x: -271, z: -102, y: 112, w: 34, h: 30 }
        ] },
      image: IMG + "1087142534_33260a25ba3941daac17427b58e77eb7.jpg",
      items: [
        { id: "cabinet", name: "서류 보관함", zoom: IMG + "1087168184_6ca9c524e5ca4613905d01535778132a.jpg", skin: "box", x: 70, y: 35, w: 18, h: 40,
          entries: [
            { text: "개인정보가 담긴 서류를 일반 업무 서류와 같은 칸에 섞어서 보관 중 · 입사자·퇴직자 서류를 같은 파일에 넣어서 보관 중", bad: true,
              label: "개인정보 서류 미분리 보관",
              why: "개인정보 서류는 다른 서류와 분리해서 잠금장치가 있는 곳에 보관해요. 퇴직자의 정보는 분리 보관해요." },
            { text: "서류철 표지에 보존기간 표시", bad: false },
            { text: "보관함 잠금장치 있음, 열쇠는 담당자가 관리", bad: false },
            { text: "보관함 열람 시 열람 기록 작성", bad: false }
          ] },
        { id: "contract", name: "책상 위 서류", zoom: IMG + "1087168266_1b48b2ee303a4de087675a85925398ab.jpg", skin: "paper", x: 45, y: 58, w: 12, h: 12,
          entries: [
            { text: "특산품 판매 위탁 계약서", bad: false },
            { text: "표준 개인정보처리위탁 계약서 양식 사용", bad: false },
            { text: "수탁사 교육·점검 조항 포함", bad: false },
            { text: "위탁 업무 범위와 재위탁 제한 조항 명시", bad: false }
          ] },
        { id: "locked", name: "잠긴 캐비닛", skin: "box", x: 2, y: 40, w: 8, h: 30,
          entries: [
            { text: "퇴직자 서류를 따로 모아 보관 중", bad: false },
            { text: "캐비닛 잠금장치 사용 중", bad: false },
            { text: "열쇠는 담당자가 따로 보관", bad: false },
            { text: "캐비닛 문에 보존기간 표 부착", bad: false }
          ] },
        { id: "account", name: "계정 메모", zoom: IMG + "1087168359_807f5812f4404f87a298e6f6234ea0ba.jpg", skin: "paper", x: 28, y: 45, w: 7, h: 9,
          entries: [
            { text: "팀 공용 계정 team01 함께 사용", bad: true, label: "공용 계정 사용",
              why: "계정은 사람마다 따로 만들고 공유하지 않아요." },
            { text: "개인 계정 비밀번호 주기적 변경", bad: false },
            { text: "계정 발급·변경 내역 기록", bad: false },
            { text: "퇴사자 계정 즉시 삭제", bad: false }
          ] },
        { id: "pc", name: "자리 비운 PC", zoom: IMG + "1087168414_9715bcbc2613430fa18c081cf18b1876.jpg", skin: "monitor", x: 15, y: 38, w: 12, h: 16,
          entries: [
            { text: "화면이 열린 채 자리를 비움", bad: true, label: "자리 비울 때 화면 미잠금",
              why: "자리를 비울 때는 화면을 잠가요." },
            { text: "백신 최신 업데이트 완료", bad: false },
            { text: "USB 저장장치 사용 차단", bad: false },
            { text: "업무 메신저 자동 로그아웃 설정", bad: false }
          ] }
      ]
    },
    {
      id: "r4", type: "find", no: 3, name: "CCTV 관제실", theme: "영상정보",
      world: { size: [820, 820], start: [0, 270, 0],
        wall: IMG + "1087214804_65b8f78d9a2741ac85950cc34f799c65.jpg", floor: IMG + "1087219236_15275c21b40c49e3b804e20edfd38ff2.jpg",
        props: [
          { label: "캐비닛과 소화기", img: PROP + "d-cabinet.jpg", x: -353, z: 49, w: 130, h: 175 },
          { label: "의자와 화분", img: PROP + "d-chair.jpg", x: -230, z: -60, w: 150, h: 150 },
          { label: "화분", img: PROP + "d-plant.jpg", x: -330, z: 260, w: 110, h: 150 },
          { label: "서버 랙 3대", img: PROP + "d-rackrow.jpg", x: -335, z: -265, w: 250, h: 177 },
          { label: "네트워크 랙", img: PROP + "d-rackclosed.jpg", x: 345, z: 225, w: 115, h: 170 },
          { item: "rack", label: "서버 랙", img: PROP + "d-rackopen.jpg", x: 335, z: 60, w: 150, h: 165 },
          { label: "CCTV 모니터 벽", img: PROP + "d-cctvwall.jpg", x: -74, z: -400, y: 138, w: 300, h: 168, face: 0 },
          { item: "sign", label: "CCTV 안내판", img: PROP + "1087219326_402df383b16546d5a26d01310b1ca1f9.jpg", x: 118, z: -345, w: 120, h: 164, face: 0 },
          { item: "door", label: "관제실 출입문", img: PROP + "1087219404_ee20515a7e4648f18699684e8d8b6154.jpg", x: 246, z: -353, w: 180, h: 240, face: 0 },
          { item: "server", label: "녹화 서버", img: PROP + "1087219470_e6f307a2ace4479e85e56e0466feb21c.jpg", x: 340, z: -110, w: 125, h: 175 },
          { item: "ctrl", label: "관제 모니터", img: PROP + "1087219515_9757e56e2db54e23a3e237d28bbe831f.jpg", x: -74, z: -295, w: 260, h: 195, face: 0 }
        ] },
      image: IMG + "1070924639_300288ecc52b4c03a37ac56dfefa17f4.jpg",
      items: [
        { id: "sign", name: "CCTV 안내판", zoom: IMG + "1087174962_c4c0db75a91748feae2aca82e6222eb2.jpg", skin: "sign", x: 12, y: 35, w: 12, h: 16,
          entries: [
            { text: "설치 목적: 시설 안전 및 화재 예방", bad: false },
            { text: "설치 장소: 로비, 주차장", bad: false },
            { text: "촬영 범위·시간: (빈칸)", bad: true, label: "촬영 범위·시간 미기재",
              why: "촬영 범위와 시간은 안내판에 꼭 적어야 해요." },
            { text: "관리책임자 성명·연락처: (빈칸)", bad: true, label: "관리책임자·연락처 미기재",
              why: "관리책임자와 연락처도 안내판 필수 항목이에요." }
          ] },
        { id: "rack", name: "서버 랙", zoom: IMG + "z-rackopen.jpg", skin: "box", x: 12, y: 52, w: 14, h: 36,
          entries: [
            { text: "랙 문이 열린 채 열쇠가 꽂혀 있음", bad: true, label: "서버 랙 시건 안 함",
              why: "영상이 저장되는 장비 랙은 항상 잠그고, 열쇠는 담당자가 따로 보관해요." },
            { text: "랙 안 장비마다 자산 번호 라벨 부착", bad: false },
            { text: "랙 뒤 케이블 묶음 정리 완료", bad: false },
            { text: "무정전 전원장치(UPS) 연결", bad: false }
          ] },
        { id: "door", name: "관제실 출입문", zoom: IMG + "1087175023_8d09f995241e4422abe47109202acfed.jpg", skin: "box", x: 82, y: 30, w: 12, h: 40,
          entries: [
            { text: "출입문 상시 개방, 출입 기록 없음", bad: true, label: "관제실 출입통제 없음",
              why: "영상정보처리기기 운영 공간은 출입을 통제하고 기록해요." },
            { text: "문에 '관계자 외 출입금지' 표지 부착", bad: false },
            { text: "관제실 안에 소화기 비치", bad: false },
            { text: "관제실 담당 부서·연락처 게시", bad: false }
          ] },
        { id: "server", name: "녹화 서버", zoom: IMG + "1087175111_460aa341f2354695b53af2787cae62ea.jpg", skin: "monitor", x: 62, y: 35, w: 10, h: 25,
          entries: [
            { text: "보관기간 지난 영상도 삭제하지 않고 계속 보관 (리조트 로비 영상 30일째 보관 중)", bad: true, label: "보관기간 지난 영상 미파기",
              why: "운영·관리 방침에 정한 보관기간이 지나면 지체 없이 파기해요." },
            { text: "서버 접근은 관리자 계정으로만 가능", bad: false },
            { text: "영상 열람 시 열람 대장에 기록", bad: false },
            { text: "서버 전원·온도 상태 매일 점검", bad: false }
          ] },
        { id: "ctrl", name: "관제 모니터", zoom: IMG + "1087175222_d5f588c5aa5b4b55a49a18958b9b9a31.jpg", skin: "monitor", x: 28, y: 38, w: 14, h: 18,
          entries: [
            { text: "관제 PC 화면 보호기와 로그인 설정 완료", bad: false },
            { text: "관제 화면이 외부인 시야에 보이지 않게 배치", bad: false },
            { text: "영상 반출은 관리책임자 승인 후 진행", bad: false },
            { text: "관제 PC 화면 캡처 기능 제한", bad: false }
          ] }
      ]
    }
  ]
};
