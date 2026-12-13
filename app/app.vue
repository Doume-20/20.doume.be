<script setup lang="ts">
import AppSidebar from "@/components/sections/AppSidebar.vue"
import AppFooter from "@/components/sections/AppFooter.vue"
</script>

<template>
  <!-- h-screen + flex : la page prend exactement l'espace restant au-dessus du footer, sans scroll de la fenêtre.
       h-dvh n'est pas supporté partout (anciens Android / WebView) : sans repli, la hauteur tombe à 0 et seul le footer reste visible -->
  <div class="bg-black h-screen supports-[height:100dvh]:h-dvh flex flex-col overflow-hidden">
    <div class="relative flex-1 min-h-0">
      <AppSidebar />
      <NuxtPage class="h-full overflow-y-auto"/>
    </div>
    <AppFooter class="shrink-0"/>
  </div>
</template>
