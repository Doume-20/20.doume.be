import type { GithubRepoInfo } from "../../app/composables/useGithubRepo"
import { GITHUB_USERNAME, FEATURED_REPOS } from "#shared/github"

// Stats + repos GitHub, mis en cache 1h côté serveur (stale-while-revalidate :
// la réponse en cache part tout de suite, puis elle est rafraîchie en arrière-plan).
// Un token optionnel (GITHUB_TOKEN) relève la limite de 60 requêtes/heure.

export interface GithubStats {
  login: string
  avatarUrl: string
  name: string | null
  publicRepos: number
  followers: number
  commitsThisYear: number
  lastCommitDate: string | null
  currentStreak: number
  longestStreak: number
}

export interface GithubPayload {
  stats: GithubStats
  repos: GithubRepoInfo[]
  updatedAt: string
}

interface ContributionDay {
  date: string
  count: number
}

const HEADERS: Record<string, string> = {
  Accept: "application/vnd.github+json",
  "User-Agent": "doume-be-site",
}
if (process.env.GITHUB_TOKEN) {
  HEADERS.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
}

async function gh<T>(path: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, { headers: HEADERS })
  if (!res.ok) throw new Error(`GitHub ${path} -> ${res.status}`)
  return (await res.json()) as T
}

function mapRepo(d: any): GithubRepoInfo {
  return {
    name: d.name,
    fullName: d.full_name,
    description: d.description,
    stars: d.stargazers_count,
    forks: d.forks_count,
    language: d.language,
    updatedAt: d.pushed_at ?? d.updated_at,
    url: d.html_url,
    pages: d.has_pages,
    hostedUrl: d.homepage,
  }
}

async function buildStats(): Promise<GithubStats> {
  const user = await gh<any>(`/users/${GITHUB_USERNAME}`)

  let commitsThisYear = 0
  let lastCommitDate: string | null = null
  let currentStreak = 0
  let longestStreak = 0

  try {
    const contrib = await $fetch<any>(
      `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`
    )
    const days: ContributionDay[] = (contrib?.contributions ?? []).filter(
      (d: ContributionDay) => !!d.date
    )

    const currentYear = new Date().getFullYear()
    commitsThisYear = days
      .filter((d) => d.date.startsWith(String(currentYear)))
      .reduce((sum, d) => sum + d.count, 0)

    const withCommits = days.filter((d) => d.count > 0)
    if (withCommits.length) {
      lastCommitDate = withCommits[withCommits.length - 1].date
    }

    // Plus long streak : jours consécutifs avec au moins 1 commit
    let streak = 0
    for (const d of days) {
      if (d.count > 0) {
        streak++
        longestStreak = Math.max(longestStreak, streak)
      } else {
        streak = 0
      }
    }

    // Streak actuel : on remonte depuis aujourd'hui, en tolérant un jour sans commit encore
    let s = 0
    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i].count > 0) {
        s++
      } else {
        if (i === days.length - 1) continue
        break
      }
    }
    currentStreak = s
  } catch {
    // Service de contributions indisponible : on garde le reste des stats
  }

  return {
    login: user.login,
    avatarUrl: user.avatar_url,
    name: user.name,
    publicRepos: user.public_repos,
    followers: user.followers,
    commitsThisYear,
    lastCommitDate,
    currentStreak,
    longestStreak,
  }
}

async function buildRepos(): Promise<GithubRepoInfo[]> {
  if (FEATURED_REPOS.length) {
    const results = await Promise.allSettled(
      FEATURED_REPOS.map((slug) => gh<any>(`/repos/${slug}`))
    )
    return results
      .filter((r): r is PromiseFulfilledResult<any> => r.status === "fulfilled")
      .map((r) => mapRepo(r.value))
  }
  const all = await gh<any[]>(`/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`)
  return all.filter((r) => !r.fork).map(mapRepo)
}

// Dernière réponse valide, gardée si GitHub tombe
let lastGood: GithubPayload | null = null

export default defineCachedEventHandler(
  async () => {
    try {
      const [stats, repos] = await Promise.all([buildStats(), buildRepos()])
      lastGood = { stats, repos, updatedAt: new Date().toISOString() }
      return lastGood
    } catch {
      if (lastGood) return lastGood
      throw createError({ statusCode: 502, statusMessage: "GitHub indisponible" })
    }
  },
  {
    name: "github",
    group: "api",
    maxAge: 60 * 60,
    swr: true,
    getKey: () => "stats",
  }
)
