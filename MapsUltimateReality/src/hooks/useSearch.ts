// Search hook for Maps Ultimate Reality

import { useState, useCallback, useRef } from 'react';
import { useMapStore } from '../store';
import { debounce } from '../utils/helpers';
import { SAMPLE_PLACES } from '../constants';
import { Place, Coordinates } from '../types';

interface SearchHookOptions {
  radius?: number;
  debounceMs?: number;
}

interface SearchHookReturn {
  query: string;
  results: Place[];
  isSearching: boolean;
  error: string | null;
  setQuery: (query: string) => void;
  search: (query: string, location?: Coordinates) => Promise<void>;
  clearSearch: () => void;
  filterResults: (filters: {
    category?: string;
    openNow?: boolean;
    minRating?: number;
    priceLevel?: number;
  }) => Place[];
}

export const useSearch = (options: SearchHookOptions = {}): SearchHookReturn => {
  const { radius = 5000, debounceMs = 300 } = options;
  
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Place[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { searchResults, setSearchResults, setIsSearching: setStoreIsSearching, clearSearch: storeClearSearch } = useMapStore();
  
  // In a real app, this would call the Google Places API
  const performSearch = useCallback(async (searchQuery: string, location?: Coordinates) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }
    
    setIsSearching(true);
    setError(null);
    
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Filter sample places based on query
      const filteredPlaces = SAMPLE_PLACES.filter(place =>
        place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        place.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        place.category?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      
      setResults(filteredPlaces);
      setSearchResults(filteredPlaces);
    } catch (err: any) {
      setError(err.message || 'Search failed');
      setResults([]);
    } finally {
      setIsSearching(false);
      setStoreIsSearching(false);
    }
  }, [setSearchResults, setStoreIsSearching]);

  // Debounced search function
  const debouncedSearch = useRef(
    debounce((searchQuery: string) => {
      performSearch(searchQuery);
    }, debounceMs)
  ).current;

  const search = useCallback(async (searchQuery: string, location?: Coordinates) => {
    setQuery(searchQuery);
    debouncedSearch(searchQuery, location);
  }, [debouncedSearch]);

  const clearSearch = useCallback(() => {
    setQuery('');
    setResults([]);
    setError(null);
    storeClearSearch();
  }, [storeClearSearch]);

  const filterResults = useCallback((filters: {
    category?: string;
    openNow?: boolean;
    minRating?: number;
    priceLevel?: number;
  }): Place[] => {
    return results.filter(place => {
      if (filters.category && place.category !== filters.category) return false;
      if (filters.openNow && !place.isOpenNow) return false;
      if (filters.minRating && (!place.rating || place.rating < filters.minRating)) return false;
      if (filters.priceLevel && place.priceLevel !== filters.priceLevel) return false;
      return true;
    });
  }, [results]);

  return {
    query,
    results,
    isSearching,
    error,
    setQuery,
    search,
    clearSearch,
    filterResults,
  };
};

export default useSearch;