// The TeeJay Exchange "TJ" mark, rebuilt from the original logo (viewBox 355 x 468).
export const TJ_PATHS = {
  bar: "M0 0H355V96H0Z",
  stem: "M129.5 96H225.5V290.5A48 48 0 0 1 129.5 290.5Z",
  hook: "M0 263H98.5V290.5A79 79 0 0 0 256.5 290.5V126H355V290.5A177.5 177.5 0 0 1 0 290.5Z",
};

export default function TJMark({ className = "", title, ...rest }) {
  return (
    <svg
      viewBox="0 0 355 468"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...rest}
    >
      <g fill="currentColor">
        <path d={TJ_PATHS.bar} />
        <path d={TJ_PATHS.stem} />
        <path d={TJ_PATHS.hook} />
      </g>
    </svg>
  );
}
