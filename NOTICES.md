# VELORA Web Beta 1 · 구성 요소와 배포 범위

이 릴리스에는 헤드폰 모델별 외부 측정 데이터베이스, AutoEq 사전 계산 결과, SoundGuys 측정 그래프 기반 EQ가 들어 있지 않습니다. 브라우저가 전달한 기기 이름에서 유형만 구분합니다. 기기 단위 보정값을 사용한 구버전과 소리가 다를 수 있습니다.

- **KEMAR** — Bill Gardner와 Keith Martin, MIT Media Laboratory, 1994. 헤드폰과 이어폰의 좌우 공간 처리에 측정 자료에서 유도한 필터를 사용합니다. [원출처](https://sound.media.mit.edu/resources/KEMAR.html) · [고지](extension/LICENSE-KEMAR.txt)
- **Blood** — Anomaly의 컴파일러를 이용해 WebAssembly로 빌드한 음향 엔진이 포함됩니다. [프로젝트](https://github.com/anomalyco/blood) · [라이선스와 종속 구성 요소 고지](extension/LICENSE-Blood.txt)
- **이전 버전** — [AutoEq의 데이터 안내](https://github.com/jaakkopasanen/AutoEq/wiki#what-is-the-license-for-the-measurement-data-and-the-results)와 [SoundGuys 이용 조건](https://www.soundguys.com/terms-of-use/)을 참고해 모델별 보정표 배포를 중단했습니다. [AutoEq 고지](extension/LICENSE-AutoEq.txt)는 이전 버전의 출처 기록입니다.

README의 이미지는 VELORA Web의 화면을 이용한 예시입니다. 비교 화면은 합성 시험 신호로 준비했으며 음악 파일을 배포하지 않습니다. 제품명은 호환성과 출처를 설명하기 위해 사용했습니다. 해당 업체의 제휴나 보증을 의미하지 않습니다.

[자세한 기술 출처](extension/출처.txt) · 위 제3자 라이선스는 각 해당 구성 요소에 적용됩니다. VELORA Web 전체에 별도 오픈소스 라이선스를 부여하지 않습니다.
