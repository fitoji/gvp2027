// Decorative, fixed beach horizon. Pure CSS/SVG so it stays cheap on every route.
function PalmSilhouette() {
  return (
    <g fill="currentColor">
      <path d="M46 360 C58 270 70 186 94 106 L106 110 C84 190 72 278 64 360 Z" />
      <g transform="translate(100 100)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <path
            key={angle}
            d="M0 0 C-28 -36 -68 -44 -104 -20 C-66 -18 -30 4 0 0 Z"
            transform={`rotate(${angle})`}
          />
        ))}
        <circle cx="-9" cy="7" r="6" />
        <circle cx="11" cy="8" r="6" />
      </g>
    </g>
  );
}

export function BeachBackdrop() {
  return (
    <div className="beach-backdrop" aria-hidden="true" data-beach-backdrop>
      <div className="beach-sky" />
      <div className="beach-sun" />
      <div className="beach-sea">
        <span className="beach-wave beach-wave--a" />
        <span className="beach-wave beach-wave--b" />
        <span className="beach-wave beach-wave--c" />
      </div>
      <svg className="beach-palm beach-palm--left" viewBox="0 0 180 360" preserveAspectRatio="xMidYMax meet">
        <PalmSilhouette />
      </svg>
      <svg className="beach-palm beach-palm--right" viewBox="0 0 180 360" preserveAspectRatio="xMidYMax meet">
        <PalmSilhouette />
      </svg>
      <div className="beach-scrim" />
    </div>
  );
}
