"use client"

import { useEffect, useRef, useState } from "react"

export default function MapComponent({ pins, searchMarkers, mapLocation, onMapClick, onPinClick, userLocation }: any) {
  const mapRef = useRef<any>(null)
  const markersRef = useRef<Map<string, any>>(new Map())
  const searchMarkersRef = useRef<any[]>([])
  const userMarkerRef = useRef<any>(null)
  const [L, setL] = useState<any>(null)
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    // Load CSS
    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
    document.head.appendChild(link)

    // Load JS
    const script = document.createElement("script")
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
    script.async = true
    script.onload = () => {
      setL((window as any).L)
    }
    document.body.appendChild(script)

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script)
      }
    }
  }, [])

  // Initialize map
  useEffect(() => {
    if (!L || isInitialized) return

    const map = L.map("map").setView([mapLocation.lat, mapLocation.lng], 13)

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map)

    mapRef.current = map

    // Handle map clicks
    map.on("click", (e: any) => {
      onMapClick(e.latlng.lat, e.latlng.lng)
    })

    setIsInitialized(true)
  }, [L, isInitialized, mapLocation, onMapClick])

  useEffect(() => {
    if (!mapRef.current || !isInitialized) return

    mapRef.current.setView([mapLocation.lat, mapLocation.lng], 13)
  }, [mapLocation, isInitialized])

  useEffect(() => {
    if (!mapRef.current || !L || !userLocation) return

    // Remove old user marker if exists
    if (userMarkerRef.current) {
      userMarkerRef.current.remove()
    }

    // Add blue circle marker for user's current location
    const userMarker = L.circleMarker([userLocation.lat, userLocation.lng], {
      radius: 8,
      fillColor: "#3b82f6",
      color: "#1e40af",
      weight: 3,
      opacity: 1,
      fillOpacity: 0.7,
    }).addTo(mapRef.current)

    // Add a larger circle for the accuracy radius
    const accuracyCircle = L.circle([userLocation.lat, userLocation.lng], {
      radius: 50,
      color: "#3b82f6",
      weight: 1,
      opacity: 0.3,
      fill: true,
      fillColor: "#3b82f6",
      fillOpacity: 0.1,
    }).addTo(mapRef.current)

    userMarkerRef.current = userMarker

    return () => {
      if (userMarkerRef.current) {
        userMarkerRef.current.remove()
      }
      if (accuracyCircle) {
        accuracyCircle.remove()
      }
    }
  }, [userLocation, L])

  useEffect(() => {
    if (!mapRef.current || !L) return

    // Remove old markers
    markersRef.current.forEach((marker) => marker.remove())
    markersRef.current.clear()

    // Add new markers
    pins.forEach((pin: any) => {
      const marker = L.circleMarker([pin.lat, pin.lng], {
        radius: 8,
        fillColor: "#0d9488",
        color: "#0f766e",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8,
      }).addTo(mapRef.current)

      marker.on("click", () => onPinClick(pin))
      markersRef.current.set(pin.id, marker)
    })
  }, [pins, L, onPinClick])

  useEffect(() => {
    if (!mapRef.current || !L) return

    // Remove old search markers
    searchMarkersRef.current.forEach((marker) => marker.remove())
    searchMarkersRef.current = []

    // Add new search markers (blue circles)
    if (searchMarkers && searchMarkers.length > 0) {
      searchMarkers.forEach((location: { lat: number; lng: number }) => {
        const searchMarker = L.circleMarker([location.lat, location.lng], {
          radius: 6,
          fillColor: "#3b82f6",
          color: "#1e40af",
          weight: 2,
          opacity: 1,
          fillOpacity: 0.6,
        }).addTo(mapRef.current)

        searchMarkersRef.current.push(searchMarker)
      })
    }

    return () => {
      searchMarkersRef.current.forEach((marker) => marker.remove())
      searchMarkersRef.current = []
    }
  }, [searchMarkers, L])

  return <div id="map" className="w-full h-full rounded-lg overflow-hidden" style={{ minHeight: "400px" }} />
}
