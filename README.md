# miniplace-web

React Web UI for **MiniPlace POS**.

이 저장소는 iOS `WKWebView` 안에서 실행되는 POS Web 화면입니다. 프로젝트의 메인 실행 입구는 `MiniPlace` iOS 저장소이며, 이 Web 앱은 iOS WebView가 로드하는 UI와 서버 API/SSE 연동을 담당합니다.

## Role

MiniPlace는 3개 축으로 나뉩니다.

| Repository | Role |
| --- | --- |
| `MiniPlace` | iOS app, WKWebView host, Native bridge, Swift SDKBridge |
| `miniplace-sdk-go` | Go SDK, gomobile binding, xcframework |
| `miniplace-web` | React Web POS UI, TypeScript bridge client, MockServer API/SSE client |

이 저장소의 책임은 다음과 같습니다.

- 메뉴, 주문, 매출, 정산 화면을 렌더링한다.
- MockServer REST API를 호출해 화면 데이터를 가져온다.
- MockServer SSE를 직접 구독해 주문 목록을 갱신한다.
- Native Bridge action을 호출해 iOS/Go SDK 기능을 사용한다.

## Stack

- React 19
- TypeScript strict
- Vite 6
- React Router 7
- TanStack Query 5
- Zustand
- Tailwind CSS 3
- jsPDF

## Data Flow

```text
React UI
→ /api/*
→ Vite proxy
→ miniplace-mock-server
```

Realtime orders:

```text
MockServer /orders/stream
→ EventSource
→ OrdersPage
→ React Query cache
```

## Native Bridge Flow

```text
React UI
→ src/bridge/namespaces/*
→ src/bridge/core/transport.ts
→ window.__miniplaceBridge.__send(...)
→ iOS BridgeRouter
→ iOS ActionHandler
→ Swift SDKBridge / Native capability
→ window.__miniplaceBridge.__receive(...)
→ Promise resolve
```

## Implemented Bridge Namespaces

- `sdk.version`
- `sdk.calculateReceipt`
- `sdk.applyDiscount`
- `sdk.aggregateSales`
- `device.info`
- `device.haptic`
- `navigation.openTab`
- `navigation.openExternal`
- `navigation.close`
- `log.write`

## Development

This app is normally run through the `MiniPlace` repository:

```bash
cd ../MiniPlace
make setup
make demo
```

Direct Web development is still possible, but bridge-backed SDK features require the iOS host:

```bash
npm install
npm run dev
```

Default URL:

```text
http://localhost:5173
```

## Verification

```bash
npm run lint
npm run build
```

## Notes

- `dist/`, `node_modules/`, and TypeScript build info are ignored.
- Browser-only mock bridge is intentionally not included. The bridge contract is owned by the iOS app.
- REST API and SSE mock data are owned by `miniplace-mock-server` in the `MiniPlace` repository.

## License

MIT
