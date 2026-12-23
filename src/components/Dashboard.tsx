import React, { useState, useMemo, useRef, useEffect } from 'react';
import { USMap } from './Maps';
import { STATES_DATA, StatesData } from '../assets/StatesData';
import { getFlagUrl } from '../assets/IconHelper';

export type StatusFilter = 'All' | 'Done' | 'Pending';
export type MapTab = 'states' | 'races' | 'arcades';
export type MapScope = 'us' | 'world';
type ViewMode = 'list' | 'grid';

const MAP_TABS: { id: MapTab; emoji: string; label: string; dataRef: string; }[] = [
  { id: 'states', emoji: '📍', label: 'States Visited',  dataRef: 'Visited' },
  // { id: 'parks', emoji: '🏞️', label: 'National Parks', dataRef: 'Parks' },
  { id: 'races', emoji: '🏃', label: 'Races', dataRef: 'Raced' },
  { id: 'arcades', emoji: '🕹️', label: 'Arcade Bars', dataRef: 'ArcadeBar' },
];

type BooleanStateKey = {
  [K in keyof StatesData]: StatesData[K] extends boolean ? K : never;
}[keyof StatesData];

const TAB_TO_STATE_KEY: Record<MapTab, BooleanStateKey> = {
  states: 'Visited',
  // parks: 'Parks',
  races: 'Raced',
  arcades: 'ArcadeBar',
};

export default function Dashboard() {
  // const [selectedLocation, setSelectedLocation] = useState<string>('Alabama');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  const hoverSourceRef = useRef<'map' | 'list' | null>(null);
  const listContainerRef = useRef<HTMLDivElement>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [activeMapTab, setActiveMapTab] = useState<MapTab>('states');
  const [mapScope, setMapScope] = useState<MapScope>('us');

  // Extract unique regions from STATES_DATA
  const regions = useMemo(() => {
    const uniqueRegions = Array.from(new Set(STATES_DATA.map((s) => s.Region))).filter(Boolean);
    return ['All', ...uniqueRegions];
  }, []);

const selectedDataset = TAB_TO_STATE_KEY[activeMapTab];

// Filter states based on selectedRegion, statusFilter, and activeMapTab
const filteredStates = useMemo(() => {
  return STATES_DATA.filter((state) => {
    const matchesRegion = selectedRegion === 'All' || state.Region === selectedRegion;
    if (!matchesRegion) return false;

    if (statusFilter === 'All' || !selectedDataset) return true;

    const isDone = Boolean(state[selectedDataset]);
    return statusFilter === 'Done' ? isDone : !isDone;
  });
}, [selectedRegion, statusFilter, activeMapTab, selectedDataset]);

  const handleMapHover = (stateName: string | null) => {
    hoverSourceRef.current = stateName ? 'map' : null;
    setHoveredState(stateName);
  };

  const handleListHover = (stateName: string | null) => {
    hoverSourceRef.current = stateName ? 'list' : null;
    setHoveredState(stateName);
  };

  useEffect(() => {
    if (!hoveredState || hoverSourceRef.current !== 'map') return;

    const el = listContainerRef.current?.querySelector<HTMLElement>(
      `[data-state="${hoveredState}"]`
    );

    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [hoveredState]);

  return (
    <div className="h-screen w-screen overflow-hidden bg-[var(--bg-main)] p-4 sm:p-6 font-sans text-[var(--text-main)] flex flex-col justify-between">
      {/* Dashboard Header */}
      <header className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center shrink-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">h0bba.github.io</h1>
          {/* <p className="text-xs sm:text-sm text-[var(--text-muted)]">h0bba</p> */}
        </div>
        {/* <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-emerald)]/10 px-3 py-1 text-xs font-medium text-[var(--color-emerald)] ring-1 ring-inset ring-[var(--color-emerald)]/20">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-emerald)] animate-pulse"></span>
            Live Sync
          </span>
        </div> */}
      </header>

      {/* FIRST ROW: Map (2/3) and Country List (1/3) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 flex-1 min-h-0 my-4">

        {/* Main Content Space: Interactive Map */}
        <div className="lg:col-span-2 flex flex-col rounded-2xl bg-[var(--bg-card)] p-4 sm:p-6 shadow-sm border border-[var(--border-subtle)] min-h-0">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <div className="flex items-center gap-2 overflow-x-auto" role="tablist" aria-label="Map views">
              {MAP_TABS.map((tab) => {
                const isSelected = activeMapTab === tab.id;
                
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    title={tab.label}
                    onClick={() => setActiveMapTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-semibold transition-all border cursor-pointer shrink-0 ${isSelected
                        ? 'bg-[var(--bg-card-hover)] text-white border-[var(--border-subtle)]/60 shadow-sm'
                        : 'bg-[var(--bg-main)]/40 text-[var(--text-muted)] border-transparent hover:bg-[var(--bg-card-hover)]/60 hover:text-white'
                      }`}
                  >
                    <span className="text-base leading-none">{tab.emoji}</span>
                    {isSelected && <span>{tab.label}</span>}
                  </button>
                );
              })}
            </div>
            <div
              className="inline-flex items-center rounded-xl bg-[var(--bg-main)]/60 p-1 border border-[var(--border-subtle)] shrink-0 opacity-50 pointer-events-none cursor-not-allowed"
              role="group"
              aria-label="Map scope"
              aria-disabled="true"
            >
              <button
                type="button"
                title="United States"
                aria-pressed={mapScope === 'us'}
                onClick={() => setMapScope('us')}
                className={`flex items-center justify-center rounded-lg px-2.5 py-1 text-base leading-none transition-all cursor-pointer ${mapScope === 'us'
                    ? 'bg-[var(--bg-card-hover)] shadow-sm ring-1 ring-[var(--border-subtle)]/60'
                    : 'opacity-50 hover:opacity-85'
                  }`}
              >
                <img
                  src={getFlagUrl("us", { size: "40x30" })}
                  className={'h-3'}
                />
              </button>
              <button
                type="button"
                title="World"
                aria-pressed={mapScope === 'world'}
                onClick={() => setMapScope('world')}
                className={`flex items-center justify-center rounded-lg px-2.5 py-1 text-base leading-none transition-all cursor-pointer ${mapScope === 'world'
                    ? 'bg-[var(--bg-card-hover)] shadow-sm ring-1 ring-[var(--border-subtle)]/60'
                    : 'opacity-50 hover:opacity-85'
                  }`}
              >
                🌍
              </button>
            </div>
          </div>

          <div className="relative flex-1 w-full rounded-xl bg-[var(--bg-main)]/60 border-2 border-dashed border-[var(--border-subtle)] flex items-center justify-center p-2 min-h-0 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-950/20 to-indigo-950/20 rounded-xl pointer-events-none"></div>

            {/* Render the full-size responsive map */}
            <USMap
              statesData={STATES_DATA}
              activeMapTab={activeMapTab}
              // selectedState={selectedLocation}
              hoveredState={hoveredState}
              onHoverState={handleMapHover}
              selectedRegion={selectedRegion}
              statusFilter={statusFilter}
            // onSelectState={setSelectedLocation}
            />
          </div>
        </div>

        {/* Right Column: Country List with Icons */}
        <div className="flex flex-col rounded-2xl bg-[var(--bg-card)] p-4 sm:p-6 shadow-sm border border-[var(--border-subtle)] min-h-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 shrink-0">
            {/* <h2 className="text-base sm:text-lg font-semibold text-white">States Visited</h2> */}
            {/* Region Filter Dropdown */}
            <select
              aria-label="Filter states by region"
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="rounded-lg bg-[var(--bg-card-hover)] border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-main)] focus:outline-none focus:border-[var(--color-blue)] cursor-pointer transition-colors"
            >
              {regions.map((region) => (
                <option key={region} value={region} className="bg-[var(--bg-card)] text-[var(--text-main)]">
                  {region === 'All' ? 'All Regions' : region}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              {/* Done / Pending Segmented Toggle */}
              <div
                role="group"
                aria-label="Filter states by visited status"
                className="inline-flex rounded-lg bg-[var(--bg-main)] p-0.5 border border-[var(--border-subtle)]"
              >
                {(['All', 'Done', 'Pending'] as StatusFilter[]).map((status) => {
                  const isActive = statusFilter === status;
                  let activeClass = 'bg-[var(--bg-card-hover)] text-white shadow-xs';
                  if (isActive && status === 'Done') {
                    activeClass = 'bg-[var(--color-emerald)]/20 text-[var(--color-emerald)]';
                  } else if (isActive && status === 'Pending') {
                    activeClass = 'bg-[var(--color-amber)]/20 text-[var(--color-amber)]';
                  }

                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`px-2 py-0.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${isActive
                        ? activeClass
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                        }`}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>

              {/* List / Grid View Toggle */}
              <div
                role="group"
                aria-label="Switch list or grid view"
                className="inline-flex rounded-lg bg-[var(--bg-main)] p-0.5 border border-[var(--border-subtle)]"
              >
                <button
                  type="button"
                  title="List view"
                  aria-label="List view"
                  onClick={() => setViewMode('list')}
                  className={`p-1 rounded-md transition-colors cursor-pointer ${viewMode === 'list'
                    ? 'bg-[var(--bg-card-hover)] text-white shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M2 3.5A.5.5 0 0 1 2.5 3h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5zm0 4A.5.5 0 0 1 2.5 7h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5zm0 4a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5z" />
                  </svg>
                </button>
                <button
                  type="button"
                  title="Grid view"
                  aria-label="Grid view"
                  onClick={() => setViewMode('grid')}
                  className={`p-1 rounded-md transition-colors cursor-pointer ${viewMode === 'grid'
                    ? 'bg-[var(--bg-card-hover)] text-white shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M2 2.5A.5.5 0 0 1 2.5 2h4a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-.5.5h-4a.5.5 0 0 1-.5-.5v-4zm7 0A.5.5 0 0 1 9.5 2h4a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-.5.5h-4a.5.5 0 0 1-.5-.5v-4zm-7 7A.5.5 0 0 1 2.5 9h4a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-.5.5h-4a.5.5 0 0 1-.5-.5v-4zm7 0A.5.5 0 0 1 9.5 9h4a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-.5.5h-4a.5.5 0 0 1-.5-.5v-4z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* States Container: List or Flag-Only Grid */}
          <div
            ref={listContainerRef}
            onMouseLeave={() => handleListHover(null)}
            className={
              viewMode === 'list'
                ? 'flex-1 overflow-y-auto space-y-2 pr-1 min-h-0'
                : 'flex-1 overflow-y-auto grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 content-start pr-1 min-h-0'
            }
          >
            {filteredStates.map((location) => {
              const isHovered = hoveredState === location.State;
              
              return viewMode === 'list' ? (
                <div
                  key={location.Code}
                  data-state={location.State}
                  onMouseEnter={() => handleListHover(location.State)}
                  // onClick={() => setSelectedLocation(location.State)}
                  className={`w-full flex items-center justify-between p-2.5 sm:p-3 rounded-xl transition-colors text-left border text-[var(--text-main)] ${isHovered
                    ? 'bg-[var(--bg-card-hover)] border-[var(--border-subtle)]/40'
                    : 'bg-[var(--bg-card-hover)]/40 border-[var(--border-subtle)] hover:bg-[var(--bg-card-hover)] hover:border-[var(--border-subtle)]/40'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-card-hover)] text-base shadow-sm">
                      <img
                        src={getFlagUrl(location.Code, { isState: true })}
                        alt={`${location.State} flag`}
                        className={`w-6 h-4 object-cover rounded-xs ${!location[selectedDataset] ? 'opacity-50 grayscale' : ''}`}
                        loading="lazy"
                      />
                    </span>
                    <div>
                      <p className="text-xs sm:text-sm font-semibold leading-tight">{location.State}</p>
                      {/* <p className="text-xs sm:text-sm font-semibold leading-tight">{String(location[selectedDataset])}</p> */}
                      <p className="text-[10px] sm:text-xs text-[var(--text-muted)]">{location.Region}</p>
                    </div>
                  </div>
                  <span className={`inline-flex items-center rounded-md px-2 py-1 text-[10px] sm:text-xs font-medium ${location[selectedDataset] === true
                    ? 'bg-[var(--color-emerald)]/10 text-[var(--color-emerald)]'
                    : location[selectedDataset] === false
                      ? 'bg-[var(--color-amber)]/10 text-[var(--color-amber)]'
                      : 'bg-slate-700/50 text-[var(--text-muted)]'
                    }`}>
                    {location[selectedDataset] === true ? `✅ Done` : 'Pending' }
                  </span>
                </div>
              ) : (
                <div
                  key={location.Code}
                  data-state={location.State}
                  title={`${location.State} (${location.Region}) — 'Done' : 'Pending'`}
                  onMouseEnter={() => handleListHover(location.State)}
                  // onClick={() => setSelectedLocation(location.State)}
                  className={`flex items-center justify-center p-2.5 rounded-xl transition-colors border aspect-[3/2] ${isHovered
                    ? 'bg-[var(--bg-card-hover)] border-[var(--border-subtle)]/40'
                    : 'bg-[var(--bg-card-hover)]/40 border-[var(--border-subtle)] hover:bg-[var(--bg-card-hover)] hover:border-[var(--border-subtle)]/40'
                    }`}
                >
                  <img
                    src={getFlagUrl(location.Code, { isState: true })}
                    alt={`${location.State} flag`}
                    className={`w-12 h-8 object-cover rounded-xs shadow-xs ${!location[selectedDataset] ? 'opacity-40 grayscale' : ''}`}
                    loading="lazy"
                  />
                </div>
              )
            })}

            {filteredStates.length === 0 && (
              <p className="col-span-full text-center text-xs text-[var(--text-muted)] py-8">
                No states match the selected filters.
              </p>
            )}
          </div>
        </div>

      </div>

      {/* SECOND ROW: Statistics Section */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 shrink-0 hidden">

        {/* Stat Card 1 */}
        <div className="rounded-2xl bg-[var(--bg-card)] p-4 shadow-sm border border-[var(--border-subtle)] flex items-center justify-between">
          <div>
            <p className="text-[10px] sm:text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Total Active Users</p>
            <p className="text-xl sm:text-2xl font-bold text-white mt-0.5">24,583</p>
            <span className="text-[10px] sm:text-xs font-medium text-[var(--color-emerald)] flex items-center gap-1 mt-0.5">
              ↑ +12.3% from last month
            </span>
          </div>
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-[var(--color-blue)]/10 text-[var(--color-blue)]">
            <svg className="h-5 w-5 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
        </div>

        {/* Stat Card 2 */}
        <div className="rounded-2xl bg-[var(--bg-card)] p-4 shadow-sm border border-[var(--border-subtle)] flex items-center justify-between">
          <div>
            <p className="text-[10px] sm:text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Mapped Countries</p>
            <p className="text-xl sm:text-2xl font-bold text-white mt-0.5">42 / 195</p>
            <span className="text-[10px] sm:text-xs font-medium text-[var(--text-muted)] flex items-center gap-1 mt-0.5">
              Coverage across 4 continents
            </span>
          </div>
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-[var(--color-indigo)]/10 text-[var(--color-indigo)]">
            <svg className="h-5 w-5 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>

        {/* Stat Card 3 */}
        <div className="rounded-2xl bg-[var(--bg-card)] p-4 shadow-sm border border-[var(--border-subtle)] flex items-center justify-between">
          <div>
            <p className="text-[10px] sm:text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Sync Latency</p>
            <p className="text-xl sm:text-2xl font-bold text-white mt-0.5">24 ms</p>
            <span className="text-[10px] sm:text-xs font-medium text-[var(--color-emerald)] flex items-center gap-1 mt-0.5">
              ↓ -4.1 ms optimal speed
            </span>
          </div>
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-[var(--color-emerald)]/10 text-[var(--color-emerald)]">
            <svg className="h-5 w-5 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
        </div>

        {/* Stat Card 4 */}
        <div className="rounded-2xl bg-[var(--bg-card)] p-4 shadow-sm border border-[var(--border-subtle)] flex items-center justify-between">
          <div>
            <p className="text-[10px] sm:text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Active Nodes</p>
            <p className="text-xl sm:text-2xl font-bold text-white mt-0.5">1,284</p>
            <span className="text-[10px] sm:text-xs font-medium text-[var(--color-amber)] flex items-center gap-1 mt-0.5">
              2 nodes pending check
            </span>
          </div>
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-[var(--color-amber)]/10 text-[var(--color-amber)]">
            <svg className="h-5 w-5 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
            </svg>
          </div>
        </div>

      </div>
    </div>
  );
}