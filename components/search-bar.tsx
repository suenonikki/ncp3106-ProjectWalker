"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"

export default function SearchBar({ onSearch }: { onSearch: (location: { lat: number; lng: number }) => void }) {
  const [query, setQuery] = useState("")
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [filteredSuggestions, setFilteredSuggestions] = useState<Array<{ name: string; lat: number; lng: number }>>([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasError, setHasError] = useState(false)

  const debounceTimer = useRef<NodeJS.Timeout | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const searchLocations = async (searchQuery: string) => {
    if (searchQuery.length < 2) {
      setShowSuggestions(false)
      setFilteredSuggestions([])
      setHasError(false)
      return
    }

    setIsLoading(true)
    setHasError(false)
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchQuery)}&format=json&limit=6`,
      )

      if (!response.ok) {
        throw new Error("Failed to fetch locations")
      }

      const results = await response.json()

      if (!Array.isArray(results) || results.length === 0) {
        setFilteredSuggestions([])
        setHasError(true)
        setShowSuggestions(true)
        return
      }

      const formattedResults = results.map((result: any) => ({
        name: result.display_name,
        lat: Number.parseFloat(result.lat),
        lng: Number.parseFloat(result.lon),
      }))

      setFilteredSuggestions(formattedResults)
      setShowSuggestions(true)
      setHasError(false)
    } catch (error) {
      console.error("Error fetching locations:", error)
      setHasError(true)
      setShowSuggestions(false)
      setFilteredSuggestions([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (value: string) => {
    setQuery(value)

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current)
    }

    if (value.length > 0) {
      setIsLoading(true)
      debounceTimer.current = setTimeout(() => {
        searchLocations(value)
      }, 300)
    } else {
      setShowSuggestions(false)
      setFilteredSuggestions([])
      setHasError(false)
    }
  }

  const handleSelectLocation = (location: (typeof filteredSuggestions)[0]) => {
    console.log("[v0] Search: navigating to", location.name, location)
    onSearch({ lat: location.lat, lng: location.lng })
    setQuery("")
    setShowSuggestions(false)
    setFilteredSuggestions([])
    setHasError(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && filteredSuggestions.length > 0) {
      e.preventDefault()
      handleSelectLocation(filteredSuggestions[0])
    } else if (e.key === "Escape") {
      setShowSuggestions(false)
    }
  }

  const handleClear = () => {
    setQuery("")
    setShowSuggestions(false)
    setFilteredSuggestions([])
    setHasError(false)
  }

  return (
    <div className="w-full max-w-sm" ref={containerRef}>
      <div className="relative bg-white rounded-lg shadow-md">
        <div className="flex gap-2 p-2">
          <div className="relative flex-1">
            <Input
              type="text"
              placeholder="Search locations worldwide..."
              value={query}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => query && setShowSuggestions(true)}
              className="pr-10 bg-white border-gray-200 focus:border-teal-500"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {query && (
                <button
                  onClick={handleClear}
                  className="text-gray-400 hover:text-gray-600 p-0.5"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <Search className="w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {showSuggestions && (
          <div className="absolute top-full mt-1 left-0 right-0 bg-white border border-gray-200 rounded-b-lg shadow-lg overflow-hidden z-50">
            {isLoading ? (
              <div className="px-4 py-3 text-sm text-gray-500 flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                Searching...
              </div>
            ) : hasError || filteredSuggestions.length === 0 ? (
              <div className="px-4 py-3 text-sm text-gray-500">
                {hasError ? "Error fetching locations" : "No locations found"}
              </div>
            ) : (
              filteredSuggestions.map((location, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectLocation(location)}
                  className="w-full text-left px-4 py-2 hover:bg-teal-50 transition-colors flex items-center gap-2 text-sm border-b last:border-b-0"
                >
                  <Search className="w-3 h-3 text-gray-400 flex-shrink-0" />
                  <span className="truncate">{location.name}</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}
