# GlowCheck — Group 5 Cosmetics Ingredient Explorer

**Data Literacy Foundations · Final Project**  
A Next.js + TypeScript + Tailwind CSS website that filters real cosmetics records by ingredient preferences, source skin-type indicators, category and price, then compares two ingredient lists.

**Team:** Group 5  
**Task 1 repository:** https://github.com/hxunx/Task-1-6-  
**Source dataset:** [Kaggle Cosmetics Datasets — kingabzpro](https://www.kaggle.com/datasets/kingabzpro/cosmetics-datasets)

> This project contains **no invented products**. Product records are generated from the real Kaggle CSV on your own computer. Before publishing any derived product data, confirm the dataset's license and the original source's redistribution terms.

## 1. Mac에서 실행하는 방법

**가장 간단한 방법:** VS Code에서 이 프로젝트 폴더를 열고 Terminal에 `bash run_mac.sh`를 입력하세요. Python, Node.js가 설치되어 있다면 라이브러리 설치 → 실제 제품 데이터 생성 → 웹사이트 실행 순서로 진행합니다. Kaggle 인증이 필요할 수 있습니다.

**한 단계씩 실행하려면** 다음 명령어를 사용하세요.

```bash
# Step 1: 가상환경 만들기 (기존 .venv를 사용해도 됩니다)
python3 -m venv .venv
source .venv/bin/activate

# Step 2: Python 준비
python -m pip install -r requirements.txt

# Step 3: 실제 Kaggle 데이터 받아서 JSON 만들기
python scripts/prepare_data.py

# Step 4: 웹사이트에 필요한 Node.js 패키지 설치
npm install

# Step 5: 웹사이트 실행
npm run dev
```

브라우저에서 **http://localhost:3000** 열기.

`npm: command not found` 오류가 나면 Node.js (LTS)를 먼저 설치해야 합니다: https://nodejs.org/

Kaggle 로그인/접근 문제가 생기면 웹사이트의 원본 CSV를 직접 다운로드한 다음 아래처럼 사용하세요.

```bash
python scripts/prepare_data.py --csv "/Users/사용자명/Downloads/cosmetics.csv"
```

**중요:** `npm run dev`만 실행하면 제품 데이터가 자동 생성되지 않습니다. `python scripts/prepare_data.py`를 먼저 한 번 실행해야 `public/products.json` 파일이 생깁니다. 데이터가 준비되지 않은 경우 웹사이트는 오류 대신 실행 방법을 보여줍니다.

## 2. 웹사이트 기능

1. **제품 필터링:** 제품명/브랜드 검색, 카테고리, 데이터셋의 피부 유형 표시, 최대 가격
2. **성분 포함/제외:** 사용자가 원하는 성분과 피할 성분을 직접 입력하면 실제 성분 목록으로 필터링
3. **제품 정렬:** 평점/가격/성분 수 순서
4. **두 제품 비교:** 공통 성분, A에만/B에만 있는 성분과 **Jaccard similarity** (교집합 수 ÷ 합집합 수)
5. **더 저렴한 대안:** 같은 카테고리의 더 저렴한 제품을 성분 유사도 순서로 제시

### 필터 조건 설명

성분명은 대소문자를 구분하지 않습니다. 단순 부분 문자열 검색은 사용하지 않습니다. 예를 들어 `glycerin`은 `ethylhexylglycerin`과 같다고 처리하지 않습니다. `fragrance (parfum)`처럼 괄호 안에 기재된 직접적인 이름은 인식합니다.

이 서비스는 성분의 **함량, 효능, 안전성, 알레르기 위험, 임상적 피부 적합성**을 판단하지 않습니다. 수록된 리스트가 완전하지 않으면 특정 성분의 불포함을 보장할 수도 없습니다. 제품 라벨을 최종 확인하세요.

## 3. 데이터 처리 방식

`scripts/prepare_data.py`가 Kaggle에서 CSV를 다운로드(`kagglehub`)하고 다음 작업을 수행합니다.

- 필수 컬럼 (`Name`, `Brand`, `Label`, `Price`, `Rank`, `Ingredients`, 피부 유형 표시)을 확인
- 제품명/브랜드/카테고리/가격/평점을 구조화
- `Ingredients` 텍스트를 성분 배열로 변환, 중복 성분 문자열 제거
- 가격이 0 이하이거나, 성분 목록이 3개 미만이거나, 목록이 불완전함을 알리는 문구가 포함된 제품 제외
- 동일 브랜드·제품명·카테고리의 중복 행 제외
- `public/products.json` 생성

**Task 1 보고서와 제품 수가 약간 다를 수 있습니다.** 이 웹사이트는 성분 제외 필터의 신뢰도를 위해 불완전한 성분 목록으로 보이는 행을 추가 제외하기 때문입니다. 기존 보고서의 평균/그래프가 자동으로 바뀌는 것은 아닙니다.

`public/products.json`은 원본 CSV가 아니라 웹사이트에서 사용할 최소한의 파생 제품 정보입니다. 다만 파생 데이터도 재배포 제한 대상일 수 있습니다.

## 4. GitHub와 Vercel 배포

1. 기존 GitHub 저장소 `https://github.com/hxunx/Task-1-6-`의 **`website/` 폴더**에 이 프로젝트 파일들을 올리세요. Task 1 노트북과 보고서 생성 코드는 지우지 않아도 됩니다.
2. `node_modules/`, `.venv/`, `.next/`, Kaggle 로그인 정보, 원본 CSV는 업로드하지 마세요.
3. **라이선스를 확인하기 전에는 `public/products.json`을 GitHub에 게시하지 마세요.** `.gitignore`에 기본 제외되어 있습니다.
4. 데이터 배포 권리가 확인되면 공개 배포에 허용되는 방법으로 생성된 JSON을 호스팅해야 합니다. 가장 단순한 방법은 저장소에 포함하는 것이지만, 재배포 권한이 불확실하면 라이선스 확인 후 허용되는 외부 데이터 저장소 등 다른 배포 방법을 정해야 합니다.
5. Vercel에서 해당 GitHub 저장소를 Import하고 **Root Directory를 `website`**로 설정합니다. Framework Preset은 `Next.js`입니다. `npm run build`가 기본 빌드 명령어입니다.
6. 배포 후 공개 웹사이트에서 실제 제품 목록이 표시되는지 반드시 확인하세요. JSON이 배포되지 않으면 안내 화면만 보이며, Task 3 제출 요건을 충족하지 않습니다.

> GitHub URL은 이 웹앱의 이전 Task 1 저장소 URL입니다. 이 코드를 자동으로 업로드하거나 배포하는 기능은 포함되어 있지 않습니다.

## 5. 개발 중 검사

```bash
npm run lint:types
python -m unittest discover -s tests -v
```

## 폴더 구성

```text
website/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/glowcheck-app.tsx
├── lib/
│   ├── matching.ts
│   └── types.ts
├── scripts/prepare_data.py
├── tests/test_prepare_data.py
├── public/
│   └── products.json           # 로컬 생성; 기본 Git 제외
├── package.json
├── postcss.config.mjs
├── requirements.txt
├── tsconfig.json
└── README.md
```

## References

- [Kaggle cosmetics dataset](https://www.kaggle.com/datasets/kingabzpro/cosmetics-datasets)
- [Next.js](https://nextjs.org/docs)
- [Tailwind CSS with Next.js](https://tailwindcss.com/docs/installation/framework-guides/nextjs)
