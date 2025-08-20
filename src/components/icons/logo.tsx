import * as React from 'react';

export function Logo(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10.5 20H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7l5 5v2" />
      <path d="m15 13-1 2-1-2-1 2-1-2" />
      <path d="m20 13-1 2-1-2-1 2-1-2" />
    </svg>
  );
}
