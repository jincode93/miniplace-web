# miniplace-web

> React Web for **MiniPlace POS** — single bundle, multi-host (WKWebView + browser kiosk).
> 사용처: [`miniplace-pos`](https://github.com/jincode93/miniplace-pos) (iOS app).

🚧 개발 중 (D7부터 본격 구현). 본 레포는 **Bridge 호스트**로서의 Web — vibe coding으로 진행.

## 스택

- React 18 + TypeScript (strict)
- Vite 5
- React Router v6 (hash mode — WKWebView SPA)
- TanStack Query v5 + Zustand
- Tailwind CSS v3
- Recharts / jsPDF / dayjs

상세 명세:
- Bridge 스키마: [docs/bridge-schema.md](https://github.com/jincode93/miniplace-pos/blob/main/docs/bridge-schema.md)
- 아키텍처: [docs/architecture.md](https://github.com/jincode93/miniplace-pos/blob/main/docs/architecture.md) §3

## 개발

```bash
npm install
npm run dev      # localhost:5173 (mock Bridge 자동 활성)
```

## 빌드

```bash
npm run build    # dist/ 생성
```

## 배포

- main push → GitHub Actions deploy.yml → GitHub Pages
- Release artifact (dist.zip) 동시 첨부

iOS 앱에서 가져가는 방법:
```bash
# in miniplace-pos
./scripts/sync-web.sh --from=local     # 옆 디렉터리 dist/
./scripts/sync-web.sh --from=release   # 최신 GitHub Release dist.zip
```

또는 Remote 모드: `https://jincode93.github.io/miniplace-web/`를 WebView가 직접 로드.

## License

MIT
