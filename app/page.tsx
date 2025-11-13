"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getSupabaseClient } from "@/lib/supabase-client"

export default function Home() {
  const router = useRouter()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkSession = async () => {
      const supabase = getSupabaseClient()
      const { data } = await supabase.auth.getSession()
      setIsLoggedIn(!!data.session)
      setIsLoading(false)
    }

    checkSession()
  }, [])

  useEffect(() => {
    if (isLoggedIn) {
      router.push("/map")
    }
  }, [isLoggedIn, router])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-teal-50 to-white">
        <div className="animate-pulse">Loading...</div>
      </div>
    )
  }

  if (isLoggedIn) {
    return null
  }

  return (
    <main className="flex items-center justify-center min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-gradient-to-br from-teal-600 to-teal-700 p-3 rounded-lg">
              <MapPin className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">PathSense</h1>
          <p className="text-gray-600">Discover and share amazing locations</p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 border border-gray-100">
          <p className="text-gray-600 text-center mb-6">
            Explore the world around you. Pin locations, share experiences, and discover hidden gems.
          </p>

          <div className="space-y-3">
            <Link href="/login" className="block">
              <Button className="w-full bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white font-semibold py-6 rounded-lg transition-all">
                Sign In
              </Button>
            </Link>
            <Link href="/signup" className="block">
              <Button
                variant="outline"
                className="w-full border-teal-200 text-teal-700 hover:bg-teal-50 font-semibold py-6 rounded-lg bg-transparent"
              >
                Create Account
              </Button>
            </Link>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-xs text-gray-500 text-center">No credit card required. Start exploring instantly.</p>
          </div>
        </div>
      </div>
    </main>
  )
}
