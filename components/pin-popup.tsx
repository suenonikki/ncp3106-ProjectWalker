"use client"

import { X, Star, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function PinPopup({ pin, onClose, onDelete }: any) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[80vh] overflow-y-auto animate-in fade-in zoom-in">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="text-lg font-bold text-gray-900">{pin.title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Rating */}
          {pin.rating > 0 && (
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${star <= pin.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-600">{pin.rating}/5</span>
            </div>
          )}

          {/* Images */}
          {pin.images && pin.images.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {pin.images.map((image: string, index: number) => (
                <img
                  key={index}
                  src={image || "/placeholder.svg"}
                  alt={`Pin image ${index + 1}`}
                  className="w-full h-20 object-cover rounded-lg border border-gray-200"
                />
              ))}
            </div>
          )}

          {/* Tags */}
          {pin.tags && pin.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {pin.tags.map((tag: string, index: number) => (
                <span
                  key={index}
                  className="inline-block bg-teal-100 text-teal-700 px-3 py-1 rounded-full text-xs font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Description */}
          {pin.description && (
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-1">Notes</h3>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{pin.description}</p>
            </div>
          )}

          {/* Location */}
          <div className="text-xs text-gray-500 p-2 bg-gray-50 rounded-lg">
            📍 {pin.lat.toFixed(4)}, {pin.lng.toFixed(4)}
          </div>

          {/* Delete Button */}
          <Button onClick={onDelete} variant="destructive" className="w-full gap-2">
            <Trash2 className="w-4 h-4" />
            Delete Pin
          </Button>
        </div>
      </div>
    </div>
  )
}
