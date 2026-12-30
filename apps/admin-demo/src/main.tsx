import { MotionProvider } from "@99mini/interactions/motion";
import { StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { App } from "./app";
import "./global.css";

// 스타일(.css.ts) 변경이 이 모듈까지 거슬러 올라와 다시 실행돼도 같은 root 를 쓴다
const root: Root = import.meta.hot?.data.root ?? createRoot(document.getElementById("root")!);
if (import.meta.hot) import.meta.hot.data.root = root;

root.render(
  <StrictMode>
    <MotionProvider>
      <App />
    </MotionProvider>
  </StrictMode>,
);
