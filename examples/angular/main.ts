import "@angular/compiler";
import { Component, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import type { ViewChangeDetail } from "@johnmorrisdotca/kazoku-ui/view-controls/element";

@Component({
  selector: "#app",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div id="scene" tabindex="0" style="height: 200px" [style.transform]="turn">Your scene</div>
    <kazoku-view-controls for="scene" (kazoku-viewchange)="draw($event)"></kazoku-view-controls>
  `,
})
class Viewer {
  turn = "";

  draw(event: Event) {
    const { yaw } = (event as CustomEvent<ViewChangeDetail>).detail;
    this.turn = `rotateY(${yaw}deg)`;
  }
}

bootstrapApplication(Viewer);
