import type { Command, Match } from './types'

/**
 * Fuzzy subsequence matcher. Small, branch-predictable, no regex, no allocation
 * in the empty-query fast path. Scoring rewards: contiguous runs, word-boundary
 * starts, and earlier matches. Good enough to feel like Raycast; cheap enough to
 * run on every keystroke over thousands of commands.
 */

const BOUNDARY = /[\s\-_/.:]/

function scoreOne(haystack: string, needle: string): { score: number; ranges: [number, number][] } | null {
  if (needle.length === 0) return { score: 0, ranges: [] }
  if (needle.length > haystack.length) return null

  const h = haystack.toLowerCase()
  const n = needle.toLowerCase()

  let score = 0
  let hi = 0
  let runStart = -1
  let prevMatched = false
  const ranges: [number, number][] = []

  for (let ni = 0; ni < n.length; ni++) {
    const c = n[ni]
    let found = -1
    while (hi < h.length) {
      if (h[hi] === c) {
        found = hi
        break
      }
      hi++
    }
    if (found === -1) return null

    // base point per matched char
    score += 1
    // contiguity bonus
    if (prevMatched) score += 4
    // word-boundary bonus
    if (found === 0 || BOUNDARY.test(h[found - 1])) score += 6
    // earliness bonus (cheap, decays)
    score += Math.max(0, 3 - found * 0.05)

    if (runStart === -1) runStart = found
    else if (found !== hi) {
      ranges.push([runStart, hi])
      runStart = found
    }
    hi = found + 1
    prevMatched = true
  }
  ranges.push([runStart, hi])

  // prefer shorter haystacks (less noise)
  score -= haystack.length * 0.01
  return { score, ranges }
}

export function matchCommand(cmd: Command, query: string): Match | null {
  if (query.length === 0) {
    return { command: cmd, score: -(cmd.weight ?? 0), ranges: [] }
  }
  // best of: title (with highlight ranges) then keywords/subtitle (no ranges)
  const title = scoreOne(cmd.title, query)
  let best = title
  let ranges = title?.ranges ?? []

  const extras = [cmd.subtitle, cmd.id, ...(cmd.keywords ?? [])]
  for (const e of extras) {
    if (!e) continue
    const r = scoreOne(e, query)
    if (r && (!best || r.score > best.score)) {
      best = r
      ranges = [] // ranges only meaningful against the title
    }
  }
  if (!best) return null
  const weightAdj = -(cmd.weight ?? 0)
  return { command: cmd, score: best.score + weightAdj, ranges }
}

/** Filter + rank a command list for a page. Pure; safe to memoize upstream. */
export function search(commands: Command[], query: string): Match[] {
  const out: Match[] = []
  for (const c of commands) {
    const m = matchCommand(c, query)
    if (m) out.push(m)
  }
  out.sort((a, b) => b.score - a.score || a.command.title.localeCompare(b.command.title))
  return out
}
