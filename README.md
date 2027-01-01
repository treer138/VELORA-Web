# VELORA Web · Beta 2

**듣고 있는 탭에서 자동 보정을 한 번 누르세요.** VELORA 데스크톱과 같은 Blood 3.0 엔진이 브라우저 안에서 작동합니다. 별도 드라이버나 백그라운드 앱이 필요 없습니다.

**[설치 ZIP 다운로드](https://github.com/treer138/VELORA-Web/releases/download/v1.0.0-beta.2/VELORA-Web-1.0.0-beta.2.zip)**　·　[홈페이지](https://velora-audio.afoothaven64.chatgpt.site/)　·　[설치 안내](extension/설치.txt)　·　[English](README.en.md)

<p align="center"><img src="docs/images/velora-web.png" width="340" alt="웹 확장의 원음, 자동 보정과 음색 설정"></p>

## 시작하기

1. ZIP을 압축 해제해 계속 보관할 폴더에 둡니다. Chrome·ego lite에서 `chrome://extensions/`, Edge에서 `edge://extensions/`를 엽니다.
2. 개발자 모드를 켜고 **압축해제된 확장 프로그램 로드**에서 manifest.json이 있는 폴더를 선택합니다. 저장소 전체를 받은 경우 [extension](extension/)을 선택합니다.
3. HTTPS 탭에서 재생을 시작하고 **자동 보정**을 누릅니다. **원음**과 번갈아 들으며 저음·중음·고음을 조절하세요. 원음 상태를 3초 유지하면 보정 연산이 멈춥니다.

기존 사용자는 설치 폴더를 백업한 뒤 같은 경로에서 파일을 교체하고 확장과 재생 탭을 새로고침하세요. 확장 ID를 유지하며 내부 버전은 3.0.0입니다. 기존 반 단위 음색 값은 정수 dB로 반올림됩니다. 데스크톱판과 동시에 사용하면 보정이 겹칩니다.

## 내 음악으로 블라인드 비교

**블라인드 비교**에서 80 MB 이하의 모노 또는 스테레오 파일을 엽니다. 1초 이상인 파일의 첫 20초까지 원음과 Balanced 100% 보정음의 음량을 맞추고 무작위로 A와 B에 배정합니다. 개인 음색은 비교 중에만 0 dB로 설정됩니다. 같은 구간을 오가며 마음에 드는 쪽이나 **차이 없음**을 고르세요. 결과는 비교 탭을 닫으면 사라집니다.

<details><summary>블라인드 비교 화면</summary>
<img src="docs/images/blind-test.png" width="420" alt="합성 시험 신호의 A/B 비교">
</details>

## 더 세밀하게 듣고 싶다면

기본값은 **Balanced 100%**입니다. [소리 설정 화면](docs/images/settings.png)에서만 추가 옵션을 표시합니다.

| 항목 | 지원 범위 |
| --- | --- |
| 프리셋 | Balanced, Vocal, Bass, Cinema, Gaming, Studio |
| 출력 유형 | 스피커, 내장 스피커, 이어폰, 헤드폰 자동 감지 및 직접 선택 |
| 조절 | 강도 0~200%, 음색 ±3 dB, 출력 −24~0 dB, 좌우 폭 ±50%, 자동 음량 보상 |
| 추가 효과 | 공간감, 악기 분리감, 저음 질감, 보컬 입체감. Studio에서는 모두 꺼집니다. |
| 파일 | VELORA 프리셋 읽기·저장, APO 형식의 PK·LSC·HSC 1~12개 가져오기. 64 KB 이하 |

설정은 보정 중인 탭에 공통 적용됩니다. 강도 0%에서도 출력 조절과 피크 제한은 유지됩니다. 원음으로 전환하면 수동 출력 감쇠도 해제됩니다.

## 권한과 한계

선택한 탭에서 activeTab과 scripting으로 오디오를 연결합니다. 다른 앱과 보호된 영상, 교차 출처 재생에는 제한이 있습니다. storage에는 설정, 불러온 필터, 자동 시작 사이트와 알림 상태를 저장합니다. 선택한 사이트에서만 자동 시작 권한을 요청합니다. 버전 알림을 켜면 alarms로 하루 한 번 홈페이지의 버전 파일을 확인합니다. 오디오와 기기 이름은 외부로 전송하지 않습니다.

[구성 요소 및 출처](NOTICES.md) · [엔진 빌드 및 검증](dsp/README.md)
