import React from "react";

interface VisualsProps {
  value: string;
  className?: string;
  size?: number;
}

/**
 * Procedural Vector Barcode generator (Code-128 visual style)
 * Generates beautifully aligned barcode strips using pure SVG paths.
 */
export const SvgBarcode: React.FC<VisualsProps> = ({ value, className = "", size = 60 }) => {
  // Generate pseudo-deterministic bar widths matching value hash
  const getBars = (str: string) => {
    let result = "1011001"; // start code
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      // Alternate light/dark bar segments
      const chunk = (code % 2 === 0) ? "1100101" : "1011011";
      result += chunk;
    }
    result += "11001101"; // stop code
    return result;
  };

  const barPattern = getBars(value);
  const width = barPattern.length * 2.5;

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <svg
        width="100%"
        height={size}
        viewBox={`0 0 ${width} 60`}
        preserveAspectRatio="none"
        className="text-slate-900 dark:text-white fill-current"
      >
        {barPattern.split("").map((char, index) => {
          if (char === "0") return null;
          return <rect key={index} x={index * 2.5} y={0} width={2.2} height="60" />;
        })}
      </svg>
      <span className="text-[10px] font-mono mt-1 tracking-[0.25em] text-slate-400 font-bold">
        {value.toUpperCase()}
      </span>
    </div>
  );
};

/**
 * Procedural Vector QR Code generator
 * Generates an high-fidelity QR representation grid using responsive SVG nodes.
 */
export const SvgQrCode: React.FC<VisualsProps> = ({ value, className = "", size = 120 }) => {
  // Determinisitc mock QR grid (21x21 matrix)
  const gridCount = 21;
  
  const isFilled = (row: number, col: number, hash: number) => {
    // 1. Finder squares at corners
    const isTopLeftFinder = row < 7 && col < 7;
    const isTopRightFinder = row < 7 && col >= gridCount - 7;
    const isBottomLeftFinder = row >= gridCount - 7 && col < 7;
    
    if (isTopLeftFinder || isTopRightFinder || isBottomLeftFinder) {
      // Draw finder pattern borders
      const r = row < 7 ? row : row >= gridCount - 7 ? row - (gridCount - 7) : row;
      const c = col < 7 ? col : col >= gridCount - 7 ? col - (gridCount - 7) : col;
      if (r === 0 || r === 6 || c === 0 || c === 6) return true;
      if (r >= 2 && r <= 4 && c >= 2 && c <= 4) return true;
      return false;
    }
    
    // 2. Alignment patterns and structural sync bars
    if (row === 6 || col === 6) {
      return (row % 2 === 0 || col % 2 === 0);
    }
    
    // 3. Procedural noise generation matching the content hash
    const cellHash = Math.abs(Math.sin((row * 13 + col * 37 + hash) * 1000));
    return cellHash > 0.45;
  };

  // Generate hash number from string
  const hashCode = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash);
  };

  const codeHash = hashCode(value);
  const squares: React.ReactNode[] = [];
  const cellSize = 100 / gridCount;

  for (let r = 0; r < gridCount; r++) {
    for (let c = 0; c < gridCount; c++) {
      if (isFilled(r, c, codeHash)) {
        squares.push(
          <rect
            key={`${r}-${c}`}
            x={c * cellSize}
            y={r * cellSize}
            width={cellSize + 0.15} // reduce hairline gaps
            height={cellSize + 0.15}
            className="fill-slate-900 dark:fill-white"
          />
        );
      }
    }
  }

  return (
    <div className={`flex flex-col items-center p-2.5 bg-white rounded-2xl border ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="text-slate-900"
      >
        <rect width="100" height="100" fill="transparent" />
        {squares}
      </svg>
      <span className="text-[8px] font-mono mt-1 text-slate-500 font-bold uppercase truncate max-w-28">
        TRACKING ACTIVE
      </span>
    </div>
  );
};
