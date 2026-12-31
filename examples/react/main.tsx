import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import type { ViewChangeDetail, ViewControlsElement } from "@johnmorrisdotca/kazoku-ui/view-controls/element";
import { createElement, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";

function Viewer() {
  const view = useRef<HTMLDivElement>(null);
  const controls = useRef<ViewControlsElement>(null);
  useEffect(() => {
    const bar = controls.current;
    const scene = view.current;
    if (!bar || !scene) return;
    scene.tabIndex = 0;
    bar.view = scene;
    const on = (event: Event) => {
      const { yaw } = (event as CustomEvent<ViewChangeDetail>).detail;
      scene.style.transform = `rotateY(${yaw}deg)`;
    };
    bar.addEventListener("kazoku-viewchange", on);
    return () => bar.removeEventListener("kazoku-viewchange", on);
  }, []);
  return (
    <>
      <div id="scene" ref={view} style={{ height: 200 }}>Your scene</div>
      {createElement("kazoku-view-controls", { ref: controls, lang: "en" })}
    </>
  );
}

const app = document.getElementById("app");
if (app) createRoot(app).render(<Viewer />);
