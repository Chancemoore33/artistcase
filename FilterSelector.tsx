'use client'

import React from 'react'

interface FilterSelectorProps {
  selectedFilter: string
  onFilterChange: (filter: string) => void
}

const filters = [
  { name: 'None', value: 'none' },
  { name: 'Vintage', value: 'vintage' },
  { name: 'Black & White', value: 'bw' },
  { name: 'Sepia', value: 'sepia' },
  { name: 'Cool', value: 'cool' },
  { name: 'Warm', value: 'warm' },
  { name: 'Dramatic', value: 'dramatic' },
  { name: 'Cinematic', value: 'cinematic' },
]

const FilterSelector: React.FC<FilterSelectorProps> = ({
  selectedFilter,
  onFilterChange,
}) => {
  return (
    <div className="w-full">
      <h3 className="text-white font-semibold mb-3">Filters</h3>
      <div className="grid grid-cols-4 gap-2">
        {filters.map((filter) => (
          <button
            key={filter.value}
            onClick={() => onFilterChange(filter.value)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              selectedFilter === filter.value
                ? 'bg-purple-600 text-white ring-2 ring-purple-400'
                : 'bg-white bg-opacity-10 text-gray-300 active:bg-opacity-20'
            }`}
          >
            {filter.name}
          </button>
        ))}
      </div>
    </div>
  )
}

export default FilterSelector
