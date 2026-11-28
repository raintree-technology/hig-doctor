import type { SVGProps } from "react";

/** HIG Doctor mark, always decorative. Keep in sync with public/logo.svg. */
export default function BrandMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M10 6h22a4 4 0 0 1 4 4v10H26v16H10a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4Z" />
      <path d="M38 28h16a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4H32a4 4 0 0 1-4-4V44h10V28Z" />
    </svg>
  );
}
