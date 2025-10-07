import { Machine } from '../types/green-room';
import { Badge } from './ui/badge';
import { useState, useRef, useEffect } from 'react';
import { Card } from './ui/card';

interface FloorMapViewProps {
  machines: Machine[];
  onMachineClick?: (machine: Machine) => void;
  selectedMachineId?: string;
}

export function FloorMapView({ machines, onMachineClick, selectedMachineId }: FloorMapViewProps) {
  const [hoveredMachine, setHoveredMachine] = useState<Machine | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement>(null);

  const getStatusColor = (status: Machine['status']) => {
    switch (status) {
      case 'active':
        return '#22c55e';
      case 'down':
        return '#ef4444';
      case 'maintenance':
        return '#eab308';
      default:
        return '#94a3b8';
    }
  };

  const handleMachineHover = (machine: Machine, event: React.MouseEvent<SVGGElement>) => {
    if (svgRef.current) {
      const svgRect = svgRef.current.getBoundingClientRect();
      const svgPoint = svgRef.current.createSVGPoint();
      svgPoint.x = event.clientX;
      svgPoint.y = event.clientY;
      const ctm = svgRef.current.getScreenCTM();
      if (ctm) {
        const transformedPoint = svgPoint.matrixTransform(ctm.inverse());
        setTooltipPosition({ x: transformedPoint.x, y: transformedPoint.y });
      }
    }
    setHoveredMachine(machine);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3>Floor Layout</h3>
        <div className="flex gap-3">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-sm text-muted-foreground">Active</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <span className="text-sm text-muted-foreground">Maintenance</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-sm text-muted-foreground">Down</span>
          </div>
        </div>
      </div>

      <div className="relative bg-muted/30 rounded-lg" style={{ minHeight: '500px' }}>
        <svg
          ref={svgRef}
          viewBox="0 0 1000 900"
          className="w-full h-full"
          style={{ minHeight: '500px', overflow: 'visible' }}
        >
          {/* Grid lines for reference */}
          <defs>
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.1" />
            </pattern>
          </defs>
          <rect width="1000" height="900" fill="url(#grid)" />

          {/* Area labels */}
          <text x="20" y="80" className="fill-muted-foreground text-sm">AXH Assembly</text>
          <text x="20" y="230" className="fill-muted-foreground text-sm">AXH Retainer</text>
          <text x="20" y="480" className="fill-muted-foreground text-sm">Measurement & Laser</text>
          <text x="20" y="630" className="fill-muted-foreground text-sm">Assembly Tables</text>

          {/* Render machines */}
          {machines.filter(m => m.x && m.y).map((machine) => {
            const isHovered = hoveredMachine?.id === machine.id;
            const isSelected = selectedMachineId === machine.id;
            const strokeWidth = isSelected ? 3 : isHovered ? 2 : 1;

            return (
              <g
                key={machine.id}
                transform={`translate(${machine.x}, ${machine.y})`}
                onMouseEnter={(e) => handleMachineHover(machine, e)}
                onMouseLeave={() => setHoveredMachine(null)}
                onClick={() => onMachineClick?.(machine)}
                style={{ cursor: 'pointer' }}
                className="transition-transform duration-200 hover:scale-110"
              >
                {/* Machine representation */}
                <rect
                  x={-25}
                  y={-25}
                  width="50"
                  height="50"
                  rx="4"
                  fill={getStatusColor(machine.status)}
                  fillOpacity="0.2"
                  stroke={getStatusColor(machine.status)}
                  strokeWidth={strokeWidth}
                  className="transition-all duration-200"
                  style={{ transformOrigin: 'center' }}
                />
                
                {/* Machine ID text */}
                <text
                  x="0"
                  y="5"
                  textAnchor="middle"
                  className="text-xs pointer-events-none select-none"
                  fill="currentColor"
                >
                  {machine.id}
                </text>
              </g>
            );
          })}
        </svg>

        {/* HTML Tooltip - positioned absolutely outside SVG */}
        {hoveredMachine && (
          <div
            className="absolute pointer-events-none z-10"
            style={{
              left: `${(hoveredMachine.x! / 1000) * 100}%`,
              top: `${(hoveredMachine.y! / 900) * 100}%`,
              transform: 'translate(40px, -40px)',
            }}
          >
            <Card className="p-3 shadow-lg border-border bg-popover animate-in fade-in-0 zoom-in-95 duration-150">
              <div className="space-y-1 min-w-[140px]">
                <p className="text-sm">{hoveredMachine.name}</p>
                <p className="text-xs text-muted-foreground">{hoveredMachine.type}</p>
                <p className="text-xs" style={{ color: getStatusColor(hoveredMachine.status) }}>
                  {hoveredMachine.status.charAt(0).toUpperCase() + hoveredMachine.status.slice(1)}
                </p>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
