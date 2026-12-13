<script setup lang="ts">
import { ref, computed } from "vue"
import { GitCommitHorizontal, FolderGit2, Clock } from "@lucide/vue"
// import DecryptReveal from "@/components/canvasui/DecryptReveal.vue"
import FlameWrap from "@/components/canvasui/FlameWrap.vue"
import StreakStatsBar from "@/components/sections/StreakStatsBar.vue"
import RepoCard from "@/components/sections/RepoCard.vue"
import { GITHUB_USERNAME } from "@/config/site"
import type { GithubRepoInfo } from "@/composables/useGithubRepo"
import type { GithubPayload } from "../../../server/api/github.get"
import Background from "./Background.vue"

const DECRYPT_CHARSET = Array.from({ length: 95 }, (_, i) =>
  String.fromCharCode(32 + i)
).join("")

// Données rendues côté serveur, mises à jour toutes les heures (voir server/api/github.get.ts)
const { data: payload } = await useFetch<GithubPayload>("/api/github")
const stats = computed(() => payload.value?.stats ?? null)

const repos = ref<GithubRepoInfo[]>(payload.value?.repos ?? [])

function formatDate(d: string | null) {
  if (!d) return "—"
  return new Date(d).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}
</script>

<template>
  <section id="github" class="relative w-full h-full bg-black">
    <Background />
    <div class="relative z-10 w-full h-full flex flex-col gap-16 py-10 px-6 md:px-16">
      <div class="max-w-4xl mx-auto w-full shrink-0">
          <div
            class="w-full min-h-80 flex flex-col items-center justify-center gap-6 p-8 bg-black/30"
          >
            <a :href="`https://github.com/${GITHUB_USERNAME}`">
              <FlameWrap
                style="border-radius: 0.375rem; display: block"
                :intensity="0.6"
                :height="100"
                :spread="8"
                :radius="40"
                :speed="0.25"
                :scale="0.75"
                :turbulence="0"
                :turbulenceScale="0.5"
                :turbulenceReach="25"
                :sparks="1.5"
                :sparkSize="0.20"
                :sparkDensity="1"
                :sparkSpeed="1"
                :rim="2.5"
                :melt="1"
                :distortion="0"
                :smoke="0"
                :ember="2"
                :scorch="0"
                :color="[1, 0.5059, 0]"
              >
                <img
                  v-if="stats?.avatarUrl"
                  :src="stats.avatarUrl"
                  :alt="stats.login"
                  class="size-20 rounded-full border-2 border-orange-400/40"
                />
              </FlameWrap>
            </a>
            <a :href="`https://github.com/${GITHUB_USERNAME}`">
              <div class="text-center">
                <h2 class="text-2xl md:text-3xl font-bold text-white">
                  @{{ stats?.login ?? GITHUB_USERNAME }}
                </h2>
                <p v-if="stats?.name" class="text-white/50 text-sm mt-1">
                  {{ stats.name }}
                </p>
              </div>
            </a>

            <div
              v-if="stats"
              class="grid grid-cols-3 gap-6 md:gap-10 text-center"
            >
              <div class="flex flex-col items-center gap-1">
                <GitCommitHorizontal class="size-4 text-orange-400" />
                <span class="text-xl font-semibold text-white">{{
                  stats?.commitsThisYear ?? 0
                }}</span>
                <span class="text-[11px] text-white/40 uppercase tracking-wider">
                  Commits / an
                </span>
              </div>
              <div class="flex flex-col items-center gap-1">
                <FolderGit2 class="size-4 text-orange-400" />
                <span class="text-xl font-semibold text-white">{{
                  stats?.publicRepos ?? 0
                }}</span>
                <span class="text-[11px] text-white/40 uppercase tracking-wider">
                  Repos publics
                </span>
              </div>
              <div class="flex flex-col items-center gap-1">
                <Clock class="size-4 text-orange-400" />
                <span class="text-xl font-semibold text-white">{{
                  formatDate(stats?.lastCommitDate ?? null)
                }}</span>
                <span class="text-[11px] text-white/40 uppercase tracking-wider">
                  Dernier commit
                </span>
              </div>
            </div>
          </div>

        <div class="mt-6">
          <StreakStatsBar
            :total-contributions="stats?.commitsThisYear ?? 0"
            :current-streak="stats?.currentStreak ?? 0"
            :longest-streak="stats?.longestStreak ?? 0"
            :last-commit-date="stats?.lastCommitDate ?? null"
          />
        </div>
      </div>

      <!-- Prend la place restante ; la grille scrolle si les repos ne rentrent pas -->
      <div class="max-w-5xl mx-auto w-full flex-1 min-h-64 flex flex-col">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h3 class="text-2xl font-semibold text-white">Projets</h3>
        </div>

        <div v-if="repos.length" class="min-h-0 overflow-y-auto p-1 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <RepoCard v-for="repo in repos" :key="repo.fullName" :repo="repo" />
        </div>
        <p v-else class="text-white/40 text-sm">Aucun repo pour le moment.</p>
      </div>
    </div>
  </section>
</template>
