'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { searchSuggestions } from '@/lib/mockData';
import { SearchResult } from '@/types';
import styles from './CompanySearch.module.css';

interface CompanySearchProps {
  placeholder?: string;
  size?: 'default' | 'large';
}

export default function CompanySearch({
  placeholder = 'Search by company name or ticker (e.g. AAPL)',
  size = 'default',
}: CompanySearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const search = useCallback((q: string) => {
    if (!q.trim()) {
      setResults([]);
      setIsOpen(false);
      return;
    }
    const lower = q.toLowerCase();
    const filtered = searchSuggestions.filter(
      (s) =>
        s.ticker.toLowerCase().includes(lower) ||
        s.name.toLowerCase().includes(lower) ||
        s.sector.toLowerCase().includes(lower)
    );
    setResults(filtered.slice(0, 7));
    setIsOpen(true);
    setActiveIndex(-1);
  }, []);

  // search is called directly in onChange — no effect needed

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (ticker: string) => {
    setQuery('');
    setIsOpen(false);
    router.push(`/report/${ticker}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      handleSelect(results[activeIndex].ticker);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (results.length > 0) handleSelect(results[0].ticker);
  };

  return (
    <div ref={containerRef} className={`${styles.wrapper} ${styles[size]}`}>
      <form onSubmit={handleSubmit} className={styles.form}>
        <span className={styles.searchIcon}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </span>
        <input
          ref={inputRef}
          id="company-search-input"
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); search(e.target.value); }}
          onKeyDown={handleKeyDown}
          onFocus={() => query && setIsOpen(true)}
          placeholder={placeholder}
          className={styles.input}
          autoComplete="off"
          spellCheck={false}
          aria-label="Search companies"
          aria-autocomplete="list"
          aria-haspopup="listbox"
          role="combobox"
          aria-controls="company-search-listbox"
          aria-expanded={isOpen}
        />
        {query && (
          <button
            type="button"
            className={styles.clearBtn}
            onClick={() => { setQuery(''); inputRef.current?.focus(); }}
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
        <button type="submit" className={`btn btn-primary ${styles.searchBtn}`} id="company-search-submit">
          Search
        </button>
      </form>

      {isOpen && results.length > 0 && (
        <div className={styles.dropdown} id="company-search-listbox" role="listbox" aria-label="Search results">
          {results.map((result, index) => (
            <button
              key={result.ticker}
              className={`${styles.dropdownItem} ${index === activeIndex ? styles.active : ''}`}
              onClick={() => handleSelect(result.ticker)}
              role="option"
              aria-selected={index === activeIndex}
              id={`search-result-${result.ticker}`}
            >
              <div className={styles.tickerBadge}>{result.ticker}</div>
              <div className={styles.companyInfo}>
                <span className={styles.companyName}>{result.name}</span>
                <span className={styles.companySector}>{result.sector}</span>
              </div>
              <div className={styles.priceInfo}>
                <span className={styles.price}>${result.price.toFixed(2)}</span>
                <span className={`${styles.change} ${result.change >= 0 ? styles.positive : styles.negative}`}>
                  {result.change >= 0 ? '+' : ''}{result.changePercent.toFixed(2)}%
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {isOpen && query && results.length === 0 && (
        <div className={styles.dropdown}>
          <div className={styles.noResults}>
            <span>No companies found for &quot;{query}&quot;</span>
            <span className={styles.noResultsHint}>Try searching by ticker symbol (e.g., AAPL, MSFT)</span>
          </div>
        </div>
      )}
    </div>
  );
}
