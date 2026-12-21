/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * A little drawing of a train being set on the rails, its lamp facing the way it goes.
 */
export default function TrackPicture() {
  return (
    <svg
      className="setup-picture"
      viewBox="0 0 240 90"
      role="img"
      aria-label="A train set on the rails, its lamp at the front"
    >
      <path className="setup-picture-sleepers" d="M14 70h212" />
      <path className="setup-picture-rail" d="M8 66h224M8 74h224" />
      <g className="setup-picture-train">
        <rect x="40" y="38" width="46" height="24" rx="4" />
        <rect x="92" y="38" width="34" height="24" rx="4" />
        <rect
          className="setup-picture-loco"
          x="132"
          y="32"
          width="58"
          height="30"
          rx="6"
        />
        <rect
          className="setup-picture-loco"
          x="174"
          y="20"
          width="10"
          height="14"
          rx="2"
        />
        <circle className="setup-picture-lamp" cx="194" cy="46" r="4" />
        <circle className="setup-picture-wheel" cx="52" cy="64" r="5" />
        <circle className="setup-picture-wheel" cx="74" cy="64" r="5" />
        <circle className="setup-picture-wheel" cx="102" cy="64" r="5" />
        <circle className="setup-picture-wheel" cx="118" cy="64" r="5" />
        <circle className="setup-picture-wheel" cx="146" cy="64" r="6" />
        <circle className="setup-picture-wheel" cx="166" cy="64" r="6" />
        <circle className="setup-picture-wheel" cx="184" cy="64" r="5" />
      </g>
      <path className="setup-picture-beam" d="M199 40l30-8v28l-30-8Z" />
      <path className="setup-picture-arrow" d="M150 12h40m-8-6 8 6-8 6" />
    </svg>
  )
}
