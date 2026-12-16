import { useState, type FormEvent } from 'react';
import { MapPin, Plus } from 'lucide-react';
import type { Trip, TripPlace } from '../../../types/trip';
import { ImageWithFallback } from '../../common/ImageWithFallback';

interface PlacesMapTabProps {
  trip: Trip;
  onAddPlace: (place: TripPlace) => void;
}

export function PlacesMapTab({ trip, onAddPlace }: PlacesMapTabProps) {
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(
    trip.places[0]?.id ?? null
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [region, setRegion] = useState('');
  const [dayNumber, setDayNumber] = useState(1);
  const [notes, setNotes] = useState('');

  const selectedPlace =
    trip.places.find((p) => p.id === selectedPlaceId) ?? trip.places[0] ?? null;

  const placeMedia = selectedPlace
    ? trip.media.filter(
        (m) =>
          m.placeId === selectedPlace.id ||
          m.locationName?.toLowerCase() === selectedPlace.name.toLowerCase()
      )
    : [];

  const handleAddPlace = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const indexOffset = trip.places.length;
    const newPlace: TripPlace = {
      id: `place-${Date.now()}`,
      tripId: trip.id,
      name: name.trim(),
      region: region.trim() || trip.destination,
      dayNumber,
      notes: notes.trim() || 'Added to route preview.',
      mapX: Math.min(84, 24 + ((indexOffset * 18) % 60)),
      mapY: Math.min(82, 26 + ((indexOffset * 19) % 55)),
    };

    onAddPlace(newPlace);
    setSelectedPlaceId(newPlace.id);
    setName('');
    setRegion('');
    setNotes('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl font-semibold">
            Places &amp; Journey Map
          </h3>
          <p className="text-sm text-[#60717C] dark:text-[#8E9CA5] mt-0.5">
            Tap any pinned stop to view its notes and photographs along the
            route canvas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0E6B74] hover:bg-[#0A5259] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add Visited Place</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddPlace}
          className="rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Place Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sindhudurg Sea Fort"
                className="w-full min-h-[40px] px-3 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Area / Region</label>
              <input
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="e.g. Malvan Coast"
                className="w-full min-h-[40px] px-3 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Trip Day</label>
              <input
                type="number"
                min={1}
                value={dayNumber}
                onChange={(e) => setDayNumber(Math.max(1, Number(e.target.value)))}
                className="w-full min-h-[40px] px-3 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm"
              />
            </div>
          </div>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Quick note about what made this place memorable..."
            className="w-full min-h-[40px] px-3.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0E6B74] text-white text-xs font-medium cursor-pointer"
            >
              Save Place
            </button>
          </div>
        </form>
      )}

      {trip.places.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8D3C8] dark:border-[#263845] p-10 text-center space-y-2">
          <p className="font-display text-xl font-semibold">
            No places pinned yet
          </p>
          <p className="text-sm text-[#60717C] dark:text-[#8E9CA5]">
            Add the beaches, viewpoints, cafes, or mountain passes your group
            visited.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Topographic Route Canvas */}
          <div className="lg:col-span-7 rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-[#EBF2F1] dark:bg-[#0F1E24] relative min-h-[340px] overflow-hidden p-4">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full opacity-55 pointer-events-none"
              aria-hidden="true"
            >
              {/* Subtle topographic contours */}
              <path
                d="M-5,25 Q25,18 45,35 T95,28"
                fill="none"
                stroke="#0E6B74"
                strokeOpacity="0.2"
                strokeWidth="0.4"
              />
              <path
                d="M-5,58 Q30,45 58,64 T105,52"
                fill="none"
                stroke="#0E6B74"
                strokeOpacity="0.2"
                strokeWidth="0.4"
              />
              <path
                d="M-5,85 Q35,72 68,88 T105,78"
                fill="none"
                stroke="#4D7C6B"
                strokeOpacity="0.22"
                strokeWidth="0.4"
              />
              {/* Route connecting line */}
              {trip.places.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#E26D5A"
                  strokeWidth="0.7"
                  strokeDasharray="1.8 1.5"
                  points={trip.places
                    .map((p) => `${p.mapX},${p.mapY}`)
                    .join(' ')}
                />
              )}
            </svg>

            {/* Interactive Pins */}
            {trip.places.map((place, idx) => {
              const isSelected = selectedPlace?.id === place.id;
              return (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => setSelectedPlaceId(place.id)}
                  style={{ left: `${place.mapX}%`, top: `${place.mapY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0E6B74]"
                >
                  <div
                    className={`px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-medium shadow-sm transition-transform ${
                      isSelected
                        ? 'bg-[#0E6B74] text-white scale-105'
                        : 'bg-white dark:bg-[#13222A] text-[#172228] dark:text-[#F1EFEA] border border-[#D8D3C8] dark:border-[#263845] hover:scale-105'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-80">
                      0{idx + 1}
                    </span>
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="whitespace-nowrap max-w-[140px] truncate">
                      {place.name}
                    </span>
                  </div>
                </button>
              );
            })}

            <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg bg-white/85 dark:bg-[#111C24]/85 backdrop-blur-sm text-[11px] text-[#4B5B65] dark:text-[#B5C1C9]">
              Interactive route canvas · Demo coordinates
            </div>
          </div>

          {/* Selected Place Details + Linked Photos */}
          <div className="lg:col-span-5 rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] p-6 flex flex-col justify-between space-y-5">
            {selectedPlace && (
              <>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#4D7C6B] dark:text-[#7BB8A2]">
                    Day {selectedPlace.dayNumber} · {selectedPlace.region}
                  </p>
                  <h4 className="font-display text-2xl font-semibold">
                    {selectedPlace.name}
                  </h4>
                  <p className="text-sm text-[#4B5B65] dark:text-[#B5C1C9] leading-relaxed">
                    {selectedPlace.notes}
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-[#F0EDE6] dark:border-[#1A2833]">
                  <p className="text-xs font-semibold text-[#354650] dark:text-[#C9D3D9]">
                    Photos at this location ({placeMedia.length})
                  </p>

                  {placeMedia.length === 0 ? (
                    <p className="text-xs text-[#60717C] dark:text-[#8E9CA5]">
                      No photographs linked to {selectedPlace.name} yet.
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5">
                      {placeMedia.map((item) => (
                        <div
                          key={item.id}
                          className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E5E2DC] dark:border-[#1E2E3A]"
                        >
                          <ImageWithFallback
                            src={item.url}
                            alt={item.title}
                            className="w-full h-full object-cover"
                            fallbackTitle={item.title}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#F0EDE6] dark:border-[#1A2833] flex flex-wrap gap-2">
                  {trip.places.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPlaceId(p.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                        p.id === selectedPlace.id
                          ? 'bg-[#E6F1F2] dark:bg-[#162C33] text-[#0E6B74] dark:text-[#7BC4CB]'
                          : 'text-[#60717C] hover:bg-[#FAF8F5] dark:hover:bg-[#182631]'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
