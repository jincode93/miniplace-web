# miniplace-web

React Web UI for **MiniPlace POS**.

이 저장소는 iOS `WKWebView` 안에서 실행되는 POS Web 화면이다. 브라우저 단독 개발도 가능해야 하므로, Native Bridge가 없을 때는 mock bridge가 자동으로 활성화된다.

## Role

MiniPlace는 3개 저장소로 나뉜다.

| Repository | Role |
| --- | --- |
| `MiniPlace` | iOS app, WKWebView host, Native bridge |
| `miniplace-sdk-go` | Go SDK, gomobile binding, xcframework |
| `miniplace-web` | React Web POS UI, TypeScript bridge, browser mock bridge |

이 저장소의 핵심 책임은 다음 두 가지다.

- Web UI에서 Native Bridge action을 호출한다.
- Native가 emit한 bridge event를 받아 Web 상태를 갱신한다.

## Stack

- React 19
- TypeScript strict
- Vite 6
- React Router 7
- TanStack Query 5
- Zustand
- Tailwind CSS 3
- jsPDF

## Bridge Flow

```text
React UI
→ src/bridge/namespaces/*
→ src/bridge/core/transport.ts
→ window.__miniplaceBridge.__send(...)
→ iOS BridgeRouter
→ iOS ActionHandler
→ response
→ window.__miniplaceBridge.__receive(...)
→ Promise resolve
```

Browser-only mode:

```text
React UI
→ transport.ts
→ src/bridge/core/mock.ts
→ mock response/event
→ React UI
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

## Event Flow

The current event scope is intentionally small.

- `order.created`

In browser mode, `src/bridge/core/mock.ts` emits a mock `order.created` event every 5 seconds. `OrdersPage` listens through `useBridgeEvent("order.created")` and inserts the order into the React Query cache.

## Development

```bash
npm install
npm run dev
```

Default URL:

```text
http://localhost:5173
```

The iOS app loads this URL in DEBUG through `WebViewBootstrap`.

## Verification

```bash
npm run lint
npm run build
```

## Notes

- `dist/`, `node_modules/`, and TypeScript build info are ignored.
- Browser mock bridge is for local development and demo only.
- Production Native behavior is owned by the iOS bridge in the `MiniPlace` repository.

## License

MIT
