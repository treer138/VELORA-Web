# VELORA Web Beta 2 · 배포 자료와 출처

## 무엇이 바뀌었나요?

| 시점 | 변경 내용 | 이유 |
| --- | --- | --- |
| Beta 1부터 | AutoEq 사전 계산값과 SoundGuys 측정 그래프에서 만든 모델별 EQ를 설치 ZIP에서 제외했습니다. | 검토한 자료만으로는 재배포 권한을 확인할 수 없었습니다. |
| Beta 2부터 | 이전 Blood 2.1 모듈과 KEMAR 기반 필터를 사용하지 않습니다. | 공개 데스크톱판의 Blood 3.0으로 처리 방식을 바꿨습니다. |
| Beta 2부터 | 기기 유형 자동 감지 외에 직접 유형을 지정하고 개인 EQ를 불러올 수 있습니다. | 모델별 데이터베이스 없이도 원하는 소리를 직접 설정할 수 있습니다. |

기존 검토는 자료를 공개판에 포함할 수 있는지에 관한 것입니다. 외부 프로젝트 전체의 이용 가능 여부를 판단한 것은 아닙니다. [AutoEq FAQ](https://github.com/jaakkopasanen/AutoEq/wiki#what-is-the-license-for-the-measurement-data-and-the-results) · [SoundGuys 이용 조건](https://www.soundguys.com/terms-of-use/)

## 현재 설치 ZIP

- 공개 VELORA 데스크톱판 1.0.0-beta.1의 [엔진 헤더](dsp/engine)를 그대로 사용하고 [웹 어댑터](dsp/bridge.c)로 연결했습니다. [Apache License 2.0 전문](extension/LICENSE-DSP.txt) · [기존 고지](dsp/UPSTREAM.md) · [빌드와 검증](dsp/README.md)
- 48 kHz K 가중 계수와 필터 설계의 참고 자료는 [ITU-R BS.1770](https://www.itu.int/rec/R-REC-BS.1770)과 [Audio EQ Cookbook](https://www.w3.org/TR/audio-eq-cookbook/)입니다. 자동 음량 보상은 방송용 LUFS 측정기가 아닙니다.
- 예시 화면과 홈페이지 그래프에는 합성 신호를 사용했습니다. 음원과 오디오 드라이버는 배포하지 않습니다. 기기와 서비스 이름은 호환성 설명용입니다.
- 사용자 EQ를 불러오면 필터 값이 브라우저에 저장됩니다. 내보낸 프리셋을 공유할 때는 원본 자료의 이용 조건을 확인하세요.

VELORA Web은 [Apache License 2.0](LICENSE)으로 배포합니다. 외부 구성 요소에는 각 구성 요소의 라이선스와 고지가 적용됩니다. 이전 버전의 라이선스 파일도 기록을 위해 보존합니다.

[설치 ZIP 안의 기술 안내](extension/출처.txt) · [사용 방법](README.md)
