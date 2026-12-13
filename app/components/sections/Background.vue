<script setup lang="ts">
import { ref, onMounted } from "vue"
import HexFloat from "@/components/canvasui/HexFloat.vue"

withDefaults(
  defineProps<{
    color?: number[]
  }>(),
  {
    color: () => [0.6431, 0.7294, 0.7255],
  }
)

// Sur écran tactile, l'animation reste active mais limitée à 24 fps :
// un canvas plein écran à 60 fps fait ramer et chauffer les téléphones.
// Le premier rendu se fait tout de suite, la cadence est ensuite réduite.
const isTouch = ref(false)
onMounted(() => {
  isTouch.value = window.matchMedia("(pointer: coarse)").matches
})
</script>

<template>
    <div class="absolute inset-0 z-0 pointer-events-none">
    <!-- https://canvasui.dev/docs/components/hex-float?size=110&gap=0.5&bevel=1&tilt=30&perspective=0.1&float=0.2&lift=0.2&radius=360&iridescence=0.55&grain=0&gapMode=custom&gapHex=a4bab9&shine=0.25 -->
      <HexFloat
        style="width: 100%; height: 100%"
        :size="110"
        :gap="0.5"
        :bevel="1"
        :tilt="30"
        :perspective="0.1"
        :float="0.18"
        :speed="1"
        :max-fps="isTouch ? 24 : 0"
        :shine="1"
        :lift="0.2"
        :radius="360"
        :flow="0"
        :swirl="0"
        :trail="0"
        :iridescence="0.25"
        :bloom="0"
        :grain="0"
        :gap-color="color"
      />
    </div>
</template>