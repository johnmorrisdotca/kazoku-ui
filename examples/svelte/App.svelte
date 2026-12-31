<script>
  import "@johnmorrisdotca/kazoku-ui/view-controls/define";
  import { onMount } from "svelte";

  let scene;
  let bar;
  onMount(() => {
    bar.addEventListener("kazoku-viewchange", (event) => {
      scene.style.transform = `rotateY(${event.detail.yaw}deg)`;
    });
  });
</script>

<div id="scene" bind:this={scene} tabindex="0" style="height: 200px">Your scene</div>
<kazoku-view-controls for="scene" bind:this={bar}></kazoku-view-controls>
