"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"
import { LogOut, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import SearchBar from "@/components/search-bar"
import PinFormModal from "@/components/pin-form-modal"
import PinPopup from "@/components/pin-popup"
import { getSupabaseClient } from "@/lib/supabase-client"

const MapComponent = dynamic(() => import("@/components/map-view"), {
  ssr: false,
  loading: () => <div className="w-full h-screen bg-gray-200 flex items-center justify-center">Loading map...</div>,
})

export default function MapPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [pins, setPins] = useState<any[]>([])
  const [showModal, setShowModal] = useState(false)
  const [selectedPin, setSelectedPin] = useState<any>(null)
  const [mapLocation, setMapLocation] = useState({ lat: 40.7128, lng: -74.006 })
  const [isLoading, setIsLoading] = useState(true)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [searchMarkers, setSearchMarkers] = useState<Array<{ lat: number; lng: number }>>([])

  useEffect(() => {
    const loadUserAndPins = async () => {
      try {
        const supabase = getSupabaseClient()

        const { data: authData } = await supabase.auth.getUser()

        if (!authData.user) {
          router.push("/")
          return
        }

        setUser({
          id: authData.user.id,
          email: authData.user.email,
          name: authData.user.user_metadata?.full_name || authData.user.email,
        })

        const { data: pinsData, error: pinsError } = await supabase
          .from("pins")
          .select("*")
          .eq("user_id", authData.user.id)

        if (!pinsError && pinsData) {
          setPins(pinsData)
        }

        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              setUserLocation({
                lat: position.coords.latitude,
                lng: position.coords.longitude,
              })
            },
            (error) => {
              console.log("Geolocation error:", error)
            },
          )
        }

        setIsLoading(false)
      } catch (error) {
        console.error("Error loading user:", error)
        setIsLoading(false)
      }
    }

    loadUserAndPins()
  }, [router])

  const handleLogout = async () => {
    const supabase = getSupabaseClient()
    await supabase.auth.signOut()
    router.push("/")
  }

  const handleAddPin = async (pinData: any) => {
    try {
      const supabase = getSupabaseClient()
      const { data: authData } = await supabase.auth.getUser()

      if (!authData.user) {
        return
      }

      const { data: newPin, error } = await supabase
        .from("pins")
        .insert([
          {
            user_id: authData.user.id,
            latitude: mapLocation.lat,
            longitude: mapLocation.lng,
            title: pinData.title,
            description: pinData.description,
          },
        ])
        .select()

      if (!error && newPin) {
        setPins([...pins, newPin[0]])
        setShowModal(false)
      }
    } catch (error) {
      console.error("Error adding pin:", error)
    }
  }

  const handleDeletePin = async (pinId: string) => {
    try {
      const supabase = getSupabaseClient()

      const { error } = await supabase.from("pins").delete().eq("id", pinId)

      if (!error) {
        setPins(pins.filter((pin) => pin.id !== pinId))
        setSelectedPin(null)
      }
    } catch (error) {
      console.error("Error deleting pin:", error)
    }
  }

  const handleMapClick = (lat: number, lng: number) => {
    setMapLocation({ lat, lng })
    setShowModal(true)
  }

  const handleSearch = (location: { lat: number; lng: number }) => {
    setSearchMarkers([location])
    setMapLocation(location)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="animate-pulse">Loading...</div>
      </div>
    )
  }

  return (
    <main className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-4 py-3 flex items-center justify-between max-w-full">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-teal-600 to-teal-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">P</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">PathSense</h1>
              <p className="text-xs text-gray-500">{user?.name || user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => setShowModal(true)}
              className="bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white gap-2"
              size="sm"
            >
              <Plus className="w-4 h-4" />
              Add Pin
            </Button>
            <Button
              onClick={handleLogout}
              variant="ghost"
              size="sm"
              className="text-gray-600 hover:text-red-600"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Map Container */}
      <div className="flex-1 relative overflow-hidden">
        {/* Map background */}
        <div className="absolute inset-0 z-0">
          <MapComponent
            pins={pins}
            searchMarkers={searchMarkers}
            mapLocation={mapLocation}
            onMapClick={handleMapClick}
            onPinClick={setSelectedPin}
            userLocation={userLocation}
          />
        </div>

        {/* Search bar overlay */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40">
          <SearchBar onSearch={handleSearch} />
        </div>
      </div>

      {/* Modals */}
      {showModal && <PinFormModal onClose={() => setShowModal(false)} onSubmit={handleAddPin} />}

      {selectedPin && (
        <PinPopup
          pin={selectedPin}
          onClose={() => setSelectedPin(null)}
          onDelete={() => handleDeletePin(selectedPin.id)}
        />
      )}
    </main>
  )
}
