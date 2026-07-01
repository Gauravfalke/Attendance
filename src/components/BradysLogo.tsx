import React from 'react';

interface BradysLogoProps {
  className?: string;
  height?: number;
  showSlogan?: boolean;
}

export default function BradysLogo({ className = '', height = 48, showSlogan = true }: BradysLogoProps) {
  // Let's compute dimensions dynamically based on height aspect ratio
  // The original logo has approx 3:1 width-to-height ratio (e.g., width=150, height=50)
  const width = Math.round(height * 3.2);

  return (
    <div className={`flex items-center select-none ${className}`} style={{ height }}>
      <svg
        viewBox="0 0 320 100"
        className="h-full w-auto overflow-visible"
        style={{ height }}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Left Side: Crescent Swooshes */}
        <g id="swooshes">
          {/* Outer Deep Blue Swoosh */}
          <path
            d="M 45,5 C 22,25 22,75 45,95 C 10,80 10,20 45,5 Z"
            fill="#0F2C59"
          />
          {/* Inner Red Swoosh */}
          <path
            d="M 52,12 C 34,30 34,70 52,88 C 25,75 25,25 52,12 Z"
            fill="#A31D1D"
          />
          {/* Accent thin blue stroke */}
          <path
            d="M 48,22 C 38,36 38,64 48,78"
            stroke="#0F2C59"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>

        {/* Text Group: "B R A D Y S" in serif style */}
        <g id="brand-text" transform="translate(12, 0)">
          {/* First Letter "B" - slightly larger, overlapping and integrated */}
          <text
            x="48"
            y="65"
            fontFamily="Georgia, 'Times New Roman', Times, serif"
            fontSize="78"
            fontWeight="bold"
            fill="#0F2C59"
            letterSpacing="2"
          >
            B
          </text>

          {/* Letters "RADYS" */}
          <text
            x="102"
            y="65"
            fontFamily="Georgia, 'Times New Roman', Times, serif"
            fontSize="64"
            fontWeight="bold"
            fill="#0F2C59"
            letterSpacing="6"
          >
            RADYS
          </text>
        </g>

        {/* Slogan Text: "Quality, Our Legacy" - red italic serif */}
        {showSlogan && (
          <g id="slogan-text" transform="translate(12, 0)">
            <text
              x="145"
              y="88"
              fontFamily="Georgia, 'Times New Roman', Times, serif"
              fontStyle="italic"
              fontSize="20"
              fontWeight="bold"
              fill="#A31D1D"
              letterSpacing="0.5"
            >
              Quality, Our Legacy
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
