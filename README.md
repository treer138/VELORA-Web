![VELORA Web의 자동 보정, 헤드폰 감지와 이퀄라이저 예시](docs/images/velora-web.png)

# VELORA Web

음악이나 영상이 재생되는 탭에서 **자동 보정**을 누르세요. 같은 구간을 들으며 **원음**으로 전환해 보고, 원하는 만큼 저음·중음·고음을 조절할 수 있습니다. 별도 드라이버 없이 브라우저 안에서 동작합니다.

**[VELORA Web Beta 1 설치용 ZIP](https://github.com/treer138/VELORA-Web/releases/download/v1.0.0-beta.1/VELORA-Web-1.0.0-beta.1.zip)**　·　[릴리스 기록](https://github.com/treer138/VELORA-Web/releases)　·　[AI 설치 프롬프트](extension/AI%20설치%20프롬프트.txt)　·　[English](README.en.md)

**1.0.0-beta.1** · 공개 테스트판 · Windows 및 macOS 데스크톱 · Chrome, Edge, ego lite · 한국어 UI

> Beta 1부터 기기 유형별 보정만 사용합니다. 외부 측정값 기반의 모델별 EQ는 제외했습니다. 기존 VELORA Audio 2.1.0 및 Web 2.1.1과 확장 ID는 같습니다. 업데이트 순서를 유지하기 위해 브라우저 내부 번호는 2.1.2입니다.

## 처음 설치하기

1. 위의 **설치용 ZIP**을 받아 계속 보관할 폴더에 압축을 풉니다. GitHub가 자동 생성하는 Source code ZIP을 받았다면 그 안의 `extension` 폴더를 사용하세요.
2. Chrome과 ego lite에서는 `chrome://extensions`, Edge에서는 `edge://extensions`를 주소창에 입력합니다.
3. **개발자 모드**를 켜고 **압축해제된 확장 프로그램 로드**를 누릅니다. `manifest.json`이 바로 보이는 폴더를 선택하세요. 설치 후에는 이 폴더를 옮기거나 지우지 마세요.
4. HTTPS 페이지에서 음악이나 영상을 먼저 재생합니다. 확장 메뉴에서 **VELORA Web → 자동 보정**을 누르고 ‘자동 보정 중’ 표시를 확인합니다.

**기존 사용자는** 확장 관리에서 현재 로드 경로를 확인하고 폴더를 백업하세요. 새 ZIP의 내용물을 기존 폴더에 덮어쓴 뒤 확장의 새로고침 버튼을 누릅니다. 팝업에 Beta 1이 표시되면 열어 둔 재생 탭도 새로고침하세요. 기존 확장을 삭제하거나 중복 설치할 필요가 없습니다.

## 소리 조절하기

| 원하는 동작 | 사용 방법 |
| --- | --- |
| 보정 전후 비교 | 같은 탭에서 **원음**과 **자동 보정**을 번갈아 누릅니다. 원음을 3초간 유지하면 보정 계산이 멈춥니다. |
| 음색 다듬기 | 90 Hz, 750 Hz, 7.5 kHz 세 대역을 ±3 dB 범위에서 0.5 dB씩 조절합니다. EQ는 모든 탭에 공통으로 저장됩니다. |
| 자주 듣는 사이트에서 자동 실행 | **이 사이트에서 자동 시작**을 켜고 해당 사이트 접근을 허용합니다. 현재 영상에서 원음을 골라도 다음 영상에서는 보정이 다시 시작될 수 있습니다. |
| EQ만 초기화 | **초기화**를 누르면 슬라이더 세 개가 0 dB로 돌아갑니다. |

72개 대역의 에너지와 순간 변화를 분석해 두드러지는 소리와 주변 대역의 균형을 조절합니다. 브라우저가 제공하는 출력 장치 정보로 헤드폰·이어폰·내장 스피커·일반 스피커를 구분하며, 이름이 숨겨져 있으면 기본 설정을 사용합니다. 첫 이미지의 사이트와 장치, EQ 값은 사용 예시입니다.

## 내 파일로 블라인드 비교하기

팝업 오른쪽 위 **Beta 1 → 내 음악으로 블라인드 비교**를 엽니다. 1초 이상의 모노 또는 스테레오 파일을 선택하세요. 최대 크기는 80 MB입니다.

1. 첫 20초 이내에서 원음과 자동 보정음의 음량 차이를 줄이고 A와 B에 무작위로 배정합니다. 이때 사용자 EQ는 0 dB입니다.
2. **재생**을 누르고 A와 B를 오가며 같은 구간을 듣습니다.
3. 더 편한 쪽이나 **차이 없음**을 고르면 어느 쪽이 원음인지 알 수 있습니다. 결과는 탭을 닫으면 사라집니다.

<p align="center"><img src="docs/images/blind-test.png" width="480" alt="5초 테스트 신호를 처리한 블라인드 비교 화면"></p>

## 권한과 개인정보

- **activeTab · scripting** — 사용자가 선택한 재생 탭에 음향 처리 코드를 연결합니다.
- **storage** — EQ, 사이트별 자동 시작과 알림 설정을 브라우저에 저장합니다.
- **선택 사이트 접근** — 자동 시작은 허용한 HTTPS 호스트에서 동작합니다. 전체 사이트 접근을 미리 허용할 필요가 없습니다.
- **alarms** — 새 버전 알림은 기본적으로 꺼져 있습니다. 켜면 홈페이지 접근 권한을 요청하고 하루 간격으로 [버전 정보](https://velora-audio.afoothaven64.chatgpt.site/version.json)를 확인합니다. 홈페이지 테스트판과 GitHub 공개판의 배포 시점이 다를 수 있습니다. GitHub판은 [Releases](https://github.com/treer138/VELORA-Web/releases)에서 직접 업데이트하세요.

재생 신호와 비교용 파일은 기기 안에서 처리합니다. 감지한 장치 이름이나 장치 ID는 저장하지 않습니다.

## 소리가 바뀌지 않을 때

- HTTPS 탭의 주 플레이어에서 재생을 시작한 뒤 확장을 다시 엽니다. 브라우저 내부 페이지, 외부 삽입 플레이어, 보호된 미디어는 처리가 제한될 수 있습니다.
- 다른 음향 보정 확장이나 데스크톱 앱을 함께 사용하면 중복 보정될 수 있습니다. 하나만 켜고 비교하세요.
- 원래 상태로 돌아가려면 자동 시작을 끄고 **원음**을 선택하세요. 삭제할 때는 확장 관리에서 제거한 뒤 재생 탭을 새로고침합니다.

## 코드와 출처

[extension](extension) 폴더를 그대로 로드할 수 있습니다. 팝업은 [popup.js](extension/popup.js), 탭 연결은 [session.js](extension/session.js), 실시간 처리는 [sound-worklet.js](extension/sound-worklet.js)가 담당합니다. Blood 2.1 엔진은 [route.js](extension/route.js)에 컴파일된 WebAssembly로 포함됩니다. 이 저장소에는 해당 엔진의 빌드 전 소스가 포함되지 않습니다.

[기술 및 데이터 출처](extension/출처.txt) · [이전 버전의 AutoEq 고지](extension/LICENSE-AutoEq.txt) · [KEMAR](extension/LICENSE-KEMAR.txt) · [Blood](extension/LICENSE-Blood.txt)

[Beta 1 구성 요소와 배포 범위](NOTICES.md)
