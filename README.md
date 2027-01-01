<h1 align="center"><img src="docs/cover.svg" width="100%" alt="VELORA Web · Blood 4.0 · Beta 3"></h1>

Beta 3는 기존 확장 ID를 유지합니다. 설치 폴더를 백업한 뒤 같은 경로에서 업데이트하세요.

<p align="center">
  <a href="LICENSE"><img src="docs/license.svg" width="156" height="24" alt="Apache License 2.0"></a>
</p>

<p align="center">
  <strong>음악이 흐르는 탭에서 원음과 보정음을 한 번에 전환하세요.</strong><br>
  Chrome과 Edge에서 드라이버 없이 작동합니다. 처음에는 Balanced 100%로 시작합니다.
</p>

<p align="center">
  <a href="https://github.com/treer138/VELORA-Web/releases/download/v1.0.0-beta.3/VELORA-Web-1.0.0-beta.3.zip"><strong>웹 확장 다운로드</strong></a>　·　<a href="#시작하기">설치 안내</a>　·　<a href="https://velora-audio.afoothaven64.chatgpt.site/">홈페이지</a>　·　<a href="https://github.com/treer138/VELORA-Web/releases/tag/v1.0.0-beta.3">릴리스와 체크섬</a>　·　<a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="docs/images/velora-web.png"><img src="docs/images/velora-web.png" width="35%" alt="자동 보정과 음색 조절"></a> <a href="docs/images/settings.png"><img src="docs/images/settings.png" width="29%" alt="프리셋과 강도 설정"></a> <a href="docs/images/blind-test.png"><img src="docs/images/blind-test.png" width="31%" alt="블라인드 비교"></a>
</p>

**자동 보정**을 누르고 **원음**과 번갈아 들어 보세요. **소리 설정**에서 보정 강도를 조절하거나 **블라인드 비교**에서 같은 구간을 어느 쪽이 원음인지 모른 채 들어볼 수 있습니다.

Windows 전체 소리에는 [VELORA Desktop](https://github.com/treer138/VELORA-Desktop)을 사용하세요. 같은 소리가 두 번 보정되지 않도록 한 번에 한 제품만 켜세요.

## Beta 3에서 달라진 점

| 원하는 작업 | 사용하는 기능 |
| --- | --- |
| 재생 중인 탭만 보정 | **자동 보정**으로 시작하고 **원음**으로 돌아갑니다. Alt+B와 Alt+A로도 전환할 수 있습니다. |
| 기기를 잘못 감지했을 때 | **소리 설정 → 출력 유형**에서 스피커, 내장 스피커, 이어폰, 헤드폰 중 하나를 고릅니다. |
| 좋아하는 설정을 다시 사용 | **소리 설정**에서 여섯 가지 프리셋을 고르거나 내 EQ 파일을 불러오고 저장합니다. |
| 보정 차이를 직접 확인 | 팝업의 **블라인드 비교**에서 같은 구간의 원음과 기본 보정음을 무작위 순서로 듣습니다. |

### 모델별 EQ는 어떻게 되나요?

외부 측정 자료의 재배포 권한을 확인하지 못해 **Beta 1부터 AutoEq 사전 계산값과 SoundGuys 측정 그래프 기반의 모델별 EQ를 기본 제공하지 않습니다.** 자동 감지는 기기 유형을 구분합니다. 모델 이름에 맞춘 보정을 원한다면 Beta 3에서 직접 사용할 수 있는 EQ 파일을 불러오세요.

Blood 4.0은 공개판 3.0의 음향 처리를 Blood 언어로 옮겼습니다. 프리셋을 바꾸면 새 필터를 준비한 뒤 20ms에 걸쳐 전환합니다. [빌드 및 검증](dsp/README.md)

## 시작하기

1. ZIP을 압축 해제해 계속 보관할 폴더에 둡니다. Chrome·ego lite에서 `chrome://extensions/`, Edge에서 `edge://extensions/`를 엽니다.
2. 개발자 모드를 켜고 **압축해제된 확장 프로그램 로드**에서 manifest.json이 있는 폴더를 선택합니다. 저장소 전체를 받은 경우 [extension](extension/)을 선택합니다.
3. HTTPS 탭에서 재생을 시작하고 **자동 보정**을 누릅니다. **원음**과 번갈아 들으며 저음·중음·고음을 조절하세요. 원음 상태를 3초 유지하면 보정 연산이 멈춥니다.

기존 사용자는 설치 폴더를 백업한 뒤 같은 경로에서 파일을 교체하고 확장과 재생 탭을 새로고침하세요. 확장 ID를 유지하며 브라우저에 표시되는 내부 번호는 4.0.0, 공개 버전은 1.0.0-beta.3입니다. 기존 0.5 dB 단위의 음색 값은 정수 dB로 반올림됩니다. 데스크톱판과 동시에 사용하면 보정이 겹칩니다.

## 내 음악으로 블라인드 비교

**블라인드 비교**에서 80 MB 이하의 모노 또는 스테레오 파일을 엽니다. 1초 이상인 파일의 첫 20초까지 원음과 Balanced 100% 보정음의 음량을 맞추고 무작위로 A와 B에 배정합니다. 개인 음색은 비교 중에만 0 dB로 설정됩니다. 같은 구간을 오가며 마음에 드는 쪽이나 **차이 없음**을 고르세요. 결과는 비교 탭을 닫으면 사라집니다.

## 더 세밀하게 듣고 싶다면

기본값은 **Balanced 100%**입니다. [소리 설정 화면](docs/images/settings.png)에서만 추가 옵션을 표시합니다.

| 항목 | 지원 범위 |
| --- | --- |
| 프리셋 | Balanced, Vocal, Bass, Cinema, Gaming, Studio |
| 출력 유형 | 스피커, 내장 스피커, 이어폰, 헤드폰 자동 감지 및 직접 선택 |
| 조절 | 강도 0~200%, 음색 ±3 dB, 출력 −24~0 dB, 좌우 폭 ±50%, 자동 음량 보상 |
| 추가 효과 | 공간감, 악기 분리감, 저음 질감, 보컬 입체감. Studio에서는 모두 꺼집니다. |
| 파일 | VELORA 프리셋 읽기·저장, APO 형식의 PK·LSC·HSC 1~12개 가져오기. 64 KB 이하 |

음색과 프리셋은 보정 중인 모든 탭에 적용됩니다. 자동 시작은 사이트별로 선택합니다. 강도 0%에서도 출력 조절과 피크 제한은 유지됩니다. 원음으로 전환하면 수동 출력 감쇠도 해제됩니다.

## 권한과 한계

선택한 탭에서 activeTab과 scripting으로 오디오를 연결합니다. 다른 앱의 소리는 처리하지 않습니다. 보호된 영상과 외부 삽입 플레이어는 지원이 제한됩니다. storage에는 설정, 불러온 필터, 자동 시작 사이트와 알림 상태를 저장합니다. 선택한 사이트에서만 자동 시작 권한을 요청합니다. 버전 알림을 켜면 alarms로 하루 한 번 홈페이지의 버전 파일을 확인합니다. 오디오와 기기 이름은 외부로 전송하지 않습니다. 내보낸 사용자 프리셋에는 필터 값이 포함되므로 공유 전에 원본 자료의 이용 조건을 확인하세요.

[엔진 빌드 및 검증](dsp/README.md) · [SHA-256](https://github.com/treer138/VELORA-Web/releases/download/v1.0.0-beta.3/SHA256SUMS.txt)

## 라이선스

VELORA Web은 [Apache License 2.0](LICENSE)으로 배포합니다. 외부 구성 요소에는 각 라이선스가 적용됩니다. 자세한 내용은 [구성 요소와 출처](NOTICES.md)에서 확인하세요.
