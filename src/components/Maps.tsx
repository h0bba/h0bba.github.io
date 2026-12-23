import React, { useMemo, useState } from "react";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import { StatesData } from "../assets/StatesData";
import { getFlagUrl } from "../assets/IconHelper";

const US_GEO = "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json";

export type StatusFilter = "All" | "Done" | "Pending";

export interface USMapProps {
    statesData: StatesData[];
    // selectedState?: string | null;
    hoveredState?: string | null;
    onHoverState?: (stateName: string | null) => void;
    selectedRegion?: string;
    statusFilter?: StatusFilter;
    // onSelectState?: (stateName: string) => void;
}

export interface WorldMapProps {
    onSelectCountry?: (countryName: string) => void;
    selectedCountry?: string | null;
}

interface GeoProperties {
    name?: string;
}

interface TooltipState {
    name: string;
    region: string;
    visited: boolean | undefined;
    x: number;
    y: number;
    flipX: boolean;
    flipY: boolean;
}

export const USMap: React.FC<USMapProps> = React.memo(({
    statesData,
    // selectedState,
    hoveredState = null,
    onHoverState,
    selectedRegion = "All",
    statusFilter = "All",
    // onSelectState,
}) => {
    const [tooltip, setTooltip] = useState<TooltipState | null>(null);

    const { visitedStates, stateRegionMap, stateInfoMap } = useMemo(() => {
        const visited = new Set<string>();
        const regionMap = new Map<string, string>();
        const infoMap = new Map<string, StatesData>();

        statesData.forEach((s) => {
            if (s.Visited) visited.add(s.State);
            if (s.Region) regionMap.set(s.State, s.Region);
            infoMap.set(s.State, s);
        });

        return { visitedStates: visited, stateRegionMap: regionMap, stateInfoMap: infoMap };
    }, [statesData]);

    const hoveredStateInfo = hoveredState ? stateInfoMap.get(hoveredState) : null;

    const handleMouseMove = (
        e: React.MouseEvent<SVGPathElement>,
        stateName: string
    ) => {
        const container = e.currentTarget.ownerSVGElement?.parentElement;
        if (!container) return;

        const rect = container.getBoundingClientRect();
        const info = stateInfoMap.get(stateName);
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        setTooltip({
            name: stateName,
            region: info?.Region ?? "Territory",
            visited: info?.Visited,
            x,
            y,
            flipX: x > rect.width - 150,
            flipY: y < 90,
        });
    };

    return (
        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
            <ComposableMap
                projection="geoAlbersUsa"
                width={800}
                height={500}
                className="w-full h-full max-h-full object-contain"
                style={{ width: "100%", height: "100%", maxHeight: "100%" }}
            >
                <Geographies geography={US_GEO}>
                    {({ geographies }) =>
                        geographies.map((geo) => {
                            const stateName = (geo.properties as GeoProperties)?.name ?? "";
                            const stateRegion = stateRegionMap.get(stateName);
                            const isKnownState = stateRegionMap.has(stateName);
                            const isVisited = visitedStates.has(stateName);
                            const isHovered = hoveredState === stateName;
                            // const isSelected = selectedState === stateName;

                            const matchesRegion =
                                selectedRegion === "All" || stateRegion === selectedRegion;
                            const matchesStatus =
                                statusFilter === "All" ||
                                (statusFilter === "Done" && isVisited) ||
                                (statusFilter === "Pending" && isKnownState && !isVisited);

                            const isStateActive = (matchesRegion && matchesStatus) || isHovered;

                            let fillColor = "color-mix(in srgb, var(--bg-card-hover, #334155) 40%, transparent)";

                            if (isHovered && isVisited) {
                                fillColor = "var(--color-emerald, #10b981)";
                            } else if (isHovered) {
                                 fillColor = "var(--bg-card-hover, #334155)";
                            } else if (isVisited) {
                                fillColor = "color-mix(in srgb, var(--color-emerald, #10b981) 40%, transparent)";
                            }

                            let strokeColor = "var(--bg-card-hover, #334155)";

                            if (isVisited) {
                                strokeColor = "var(--color-emerald, #10b981)";
                            }

                            // const hoverClass = isSelected
                            //     ? "hover:!fill-[var(--color-blue)]"
                            //     : isVisited
                            //       ? "hover:!fill-[var(--color-emerald)]"
                            //       : "hover:!fill-[var(--bg-card-hover)]";
                            const hoverClass = isVisited
                                ? "hover:!fill-[var(--color-emerald)]"
                                : "hover:!fill-[var(--bg-card-hover)]";

                            const mapStyle: React.CSSProperties = {
                                fill: fillColor,
                                stroke: strokeColor,
                                strokeWidth: 1,
                                outline: "none",
                                transition: "fill 0.2s ease, opacity 0.3s ease",
                                // cursor: isStateActive ? "pointer" : "default",
                                cursor: "default",
                            };

                            return (
                                <Geography
                                    key={geo.rsmKey}
                                    geography={geo}
                                    tabIndex={-1}
                                    onMouseEnter={(e) => {
                                        if (stateName) {
                                            handleMouseMove(e, stateName);
                                            onHoverState?.(stateName);
                                        }
                                    }}
                                    // onMouseMove={(e) => stateName && handleMouseMove(e, stateName)}
                                    onMouseLeave={() => {
                                        setTooltip(null);
                                        onHoverState?.(null);
                                    }}
                                    // onClick={() => {
                                    //     if (stateName && onSelectState) {
                                    //         onSelectState(stateName);
                                    //     }
                                    // }}
                                    // className={`${hoverClass} active:!fill-[var(--color-blue,#2563eb)] ${
                                    className={`${hoverClass} ${isStateActive ? "opacity-100" : "opacity-20"
                                        }`}
                                    style={mapStyle}
                                />
                            );
                        })
                    }
                </Geographies>
            </ComposableMap>
            {hoveredStateInfo && !tooltip && (
                <div className="pointer-events-none absolute top-3 left-3 z-20 flex items-center gap-2.5 rounded-xl bg-[var(--bg-card,#0f172a)]/95 px-3 py-2 text-xs shadow-lg border border-[var(--border-subtle,#3b82f6)]/40 backdrop-blur-xs">
                    <img
                        src={getFlagUrl(hoveredStateInfo.Code, {isState: true})}
                        alt={`${hoveredStateInfo.State} flag`}
                        className={`w-7 h-5 object-cover rounded-xs shadow-xs ${!hoveredStateInfo.Visited ? "opacity-50 grayscale" : ""
                            }`}
                    />
                    <div>
                        <p className="font-semibold text-white leading-tight">
                            {hoveredStateInfo.State}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted,#94a3b8)]">
                            {hoveredStateInfo.Region}
                        </p>
                    </div>
                    <span
                        className={`ml-1 inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-medium ${hoveredStateInfo.Visited === true
                                ? "bg-[var(--color-emerald,#10b981)]/15 text-[var(--color-emerald,#10b981)]"
                                : hoveredStateInfo.Visited === false
                                    ? "bg-[var(--color-amber,#f59e0b)]/15 text-[var(--color-amber,#f59e0b)]"
                                    : "bg-slate-700/50 text-[var(--text-muted,#94a3b8)]"
                            }`}
                    >
                        {hoveredStateInfo.Visited === true ? "✅ Done" : "Pending"}
                    </span>
                </div>
            )}
            {tooltip && (
                <div
                    style={{
                        left: `${tooltip.x + (tooltip.flipX ? -12 : 12)}px`,
                        top: `${tooltip.y + (tooltip.flipY ? 16 : -12)}px`,
                    }}
                    className={`pointer-events-none absolute z-20 rounded-xl bg-[var(--bg-card,#0f172a)]/95 px-3 py-2 text-xs shadow-lg border border-[var(--border-subtle,#334155)] backdrop-blur-xs whitespace-nowrap ${tooltip.flipX ? "-translate-x-full" : ""
                        } ${tooltip.flipY ? "" : "-translate-y-full"}`}
                >
                    <p className="font-semibold text-white">{tooltip.name}</p>
                    <p className="text-[11px] text-[var(--text-muted,#94a3b8)] mb-1">
                        {tooltip.region}
                    </p>
                    <span
                        className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium ${tooltip.visited === true
                                ? "bg-[var(--color-emerald,#10b981)]/15 text-[var(--color-emerald,#10b981)]"
                                : tooltip.visited === false
                                    ? "bg-[var(--color-amber,#f59e0b)]/15 text-[var(--color-amber,#f59e0b)]"
                                    : "bg-slate-700/50 text-[var(--text-muted,#94a3b8)]"
                            }`}
                    >
                        {tooltip.visited === true ? "✅ Done" : "Pending"}
                    </span>
                </div>
            )}
        </div>
    );
});
