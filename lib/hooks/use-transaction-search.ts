"use client"

import { useState, useEffect, useMemo } from "react"
import { TransactionData } from "@/types/transaction"

export interface SearchMatch {
  field: "description" | "amount" | "date"
  indices: [number, number][] // start, end pairs untuk highlight
}

export interface SearchResult {
  transaction: TransactionData
  matches: SearchMatch[]
}

/**
 * Tokenize query menjadi kata-kata individual untuk multi-word search.
 * "makan siang" → ["makan", "siang"] — semua kata harus match (AND logic).
 */
function tokenize(query: string): string[] {
  return query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(t => t.length > 0)
}

/**
 * Cari semua indeks kemunculan needle di dalam haystack (case-insensitive).
 * Return array of [start, end] pairs.
 */
function findIndices(haystack: string, needle: string): [number, number][] {
  const result: [number, number][] = []
  const lower = haystack.toLowerCase()
  let start = 0
  while (start < lower.length) {
    const idx = lower.indexOf(needle, start)
    if (idx === -1) break
    result.push([idx, idx + needle.length])
    start = idx + 1
  }
  return result
}

/**
 * Format nominal untuk searching — user bisa cari "50rb", "1jt", "50000", dll.
 */
function normalizeAmount(amount: number): string[] {
  const full = amount.toLocaleString("id-ID")
  const compact: string[] = []

  if (amount >= 1_000_000) {
    compact.push((amount / 1_000_000).toFixed(1).replace(".0", "") + "jt")
    compact.push((amount / 1_000_000).toFixed(1).replace(".0", "") + " jt")
  }
  if (amount >= 1_000) {
    compact.push(Math.round(amount / 1_000) + "rb")
    compact.push(Math.round(amount / 1_000) + " rb")
  }
  return [String(amount), full, ...compact]
}

/**
 * Format tanggal untuk searching — user bisa cari "jan", "januari", "2025", dll.
 */
function normalizeDate(date: Date): string[] {
  const d = new Date(date)
  return [
    d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }).toLowerCase(),
    d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }).toLowerCase(),
    d.toLocaleDateString("id-ID", { month: "long", year: "numeric" }).toLowerCase(),
    d.toLocaleDateString("id-ID", { month: "short" }).toLowerCase(),
    String(d.getFullYear()),
  ]
}

function searchTransaction(t: TransactionData, tokens: string[]): SearchMatch[] | null {
  const description = t.description.toLowerCase()
  const amountVariants = normalizeAmount(Number(t.amount))
  const dateVariants = normalizeDate(new Date(t.transactionDate))

  const allMatches: SearchMatch[] = []

  for (const token of tokens) {
    let tokenFound = false

    // 1. Search di description
    const descIndices = findIndices(t.description, token)
    if (descIndices.length > 0) {
      allMatches.push({ field: "description", indices: descIndices })
      tokenFound = true
    }

    // 2. Search di nominal (amount)
    if (!tokenFound) {
      const amountMatch = amountVariants.some(v => v.includes(token))
      if (amountMatch) {
        allMatches.push({ field: "amount", indices: [] })
        tokenFound = true
      }
    }

    // 3. Search di tanggal
    if (!tokenFound) {
      const dateMatch = dateVariants.some(v => v.includes(token))
      if (dateMatch) {
        allMatches.push({ field: "date", indices: [] })
        tokenFound = true
      }
    }

    // Semua token harus match (AND logic) — kalau satu gagal, transaksi ini tidak masuk
    if (!tokenFound) return null
  }

  return allMatches.length > 0 ? allMatches : null
}

interface UseTransactionSearchOptions {
  debounceMs?: number
}

interface UseTransactionSearchReturn {
  query: string
  setQuery: (q: string) => void
  debouncedQuery: string
  results: SearchResult[]
  isSearching: boolean
  hasQuery: boolean
  clearSearch: () => void
  totalMatches: number
}

export function useTransactionSearch(
  transactions: TransactionData[],
  options: UseTransactionSearchOptions = {}
): UseTransactionSearchReturn {
  const { debounceMs = 300 } = options

  const [query, setQuery] = useState("")
  const [debouncedQuery, setDebouncedQuery] = useState("")

  // Debounce
  useEffect(() => {
    if (query === "") {
      setDebouncedQuery("")
      return
    }
    const timer = setTimeout(() => setDebouncedQuery(query), debounceMs)
    return () => clearTimeout(timer)
  }, [query, debounceMs])

  const isSearching = query !== debouncedQuery && query !== ""

  const results = useMemo<SearchResult[]>(() => {
    if (!debouncedQuery.trim()) return []

    const tokens = tokenize(debouncedQuery)
    if (tokens.length === 0) return []

    const matched: SearchResult[] = []
    for (const t of transactions) {
      const matches = searchTransaction(t, tokens)
      if (matches !== null) {
        matched.push({ transaction: t, matches })
      }
    }
    return matched
  }, [transactions, debouncedQuery])

  const clearSearch = () => {
    setQuery("")
    setDebouncedQuery("")
  }

  return {
    query,
    setQuery,
    debouncedQuery,
    results,
    isSearching,
    hasQuery: debouncedQuery.trim().length > 0,
    clearSearch,
    totalMatches: results.length,
  }
}
