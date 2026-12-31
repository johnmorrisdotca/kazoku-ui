<script setup>
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import { onMounted, ref } from "vue";

const view = ref(null);
const bar = ref(null);
onMounted(() => {
  bar.value.view = view.value;
  bar.value.addEventListener("kazoku-viewchange", (event) => {
    view.value.style.transform = `rotateY(${event.detail.yaw}deg)`;
  });
});
</script>
<template>
  <div id="scene" ref="view" tabindex="0" style="height: 200px">Your scene</div>
  <kazoku-view-controls ref="bar" />
</template>
