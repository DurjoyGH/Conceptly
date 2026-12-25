import type { ReactNode } from "react";
import type { AnalogyScene } from "@/domain/answer";

/** Wraps one selectable part of a scene. Its shapes draw with currentColor and var(--part). */
type PartOf = (index: number, children: ReactNode) => ReactNode;

const line = { stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const shape = { ...line, fill: "var(--part)" } as const;
const stroke = { ...line, fill: "none" } as const;

/** Line drawings on a 240 by 150 canvas. Each has exactly three parts, matching the three pairs. */
export const SCENES: Record<AnalogyScene, (part: PartOf) => ReactNode> = {
  dictionary: (part) => (
    <>
      {part(
        0,
        <>
          <path d="M30 40c30-12 62-10 90 4v82c-28-14-60-16-90-4z" {...shape} />
          <path d="M44 56c18-5 40-4 60 3M44 72c18-5 40-4 60 3M44 88c18-5 40-4 60 3" {...stroke} />
        </>,
      )}
      {part(1, <path d="M112 18h16v44l-8-8-8 8z" {...shape} />)}
      {part(
        2,
        <>
          <path d="M210 40c-30-12-62-10-90 4v82c28-14 60-16 90-4z" {...shape} />
          <path d="M142 62l50 44M192 62l-50 44" {...stroke} />
        </>,
      )}
    </>
  ),
  plates: (part) => (
    <>
      <path d="M76 130h88" {...stroke} />
      {part(
        0,
        <>
          <ellipse cx="120" cy="118" rx="44" ry="8" {...shape} />
          <ellipse cx="120" cy="106" rx="44" ry="8" {...shape} />
          <ellipse cx="120" cy="94" rx="44" ry="8" {...shape} />
        </>,
      )}
      {part(
        1,
        <>
          <ellipse cx="52" cy="40" rx="36" ry="7" {...shape} />
          <path d="M92 48c14 6 20 14 22 26m-8-6 8 8 6-10" {...stroke} />
        </>,
      )}
      {part(
        2,
        <>
          <ellipse cx="190" cy="40" rx="36" ry="7" {...shape} />
          <path d="M132 76c2-14 8-22 20-28m-10-2 12 2-4 10" {...stroke} />
        </>,
      )}
    </>
  ),
  "wall-socket": (part) => (
    <>
      {part(
        0,
        <>
          <rect x="16" y="46" width="60" height="60" rx="8" {...shape} />
          <circle cx="36" cy="76" r="4" {...stroke} />
          <circle cx="56" cy="76" r="4" {...stroke} />
        </>,
      )}
      {part(
        1,
        <>
          <path d="M184 20h28l12 28h-52zM198 48v22m-14 0h28" {...shape} />
          <circle cx="198" cy="112" r="18" {...shape} />
          <path d="M198 98v28M184 112h28" {...stroke} />
        </>,
      )}
      {part(
        2,
        <>
          <rect x="98" y="62" width="52" height="28" rx="6" {...shape} />
          <path d="M76 76h22M150 70c12-4 12-16 24-16M150 82c12 4 14 30 30 30M112 76h4M130 76h4" {...stroke} />
        </>,
      )}
    </>
  ),
  cloakroom: (part) => (
    <>
      {part(
        0,
        <>
          <path d="M44 24c0-8 12-8 12 0 0 5-6 5-6 11" {...stroke} />
          <path d="M50 35 26 50l-8 38 13 3v41h38V91l13-3-8-38z" {...shape} />
          <path d="M50 50v82" {...stroke} />
        </>,
      )}
      {part(
        1,
        <>
          <path d="M104 62h34l12 14-12 14h-34z" {...shape} />
          <circle cx="138" cy="76" r="3" {...stroke} />
          <path d="M112 72h14M112 80h10" {...stroke} />
        </>,
      )}
      {part(
        2,
        <>
          <rect x="172" y="28" width="52" height="104" rx="4" {...shape} />
          <path d="M172 54h52M172 80h52M172 106h52M184 41h12M184 67h20M184 93h12M184 119h18" {...stroke} />
        </>,
      )}
    </>
  ),
  "sorting-office": (part) => (
    <>
      {part(
        0,
        <>
          <path d="M18 60a22 22 0 0 1 44 0v50H18z" {...shape} />
          <path d="M28 66h24M40 110v24" {...stroke} />
        </>,
      )}
      {part(
        1,
        <>
          <rect x="88" y="22" width="60" height="28" rx="4" {...shape} />
          <rect x="88" y="62" width="60" height="28" rx="4" {...shape} />
          <rect x="88" y="102" width="60" height="28" rx="4" {...shape} />
          <path d="M98 30h16v12H98zM118 30h16v12h-16zM98 70h16v12H98zM98 110h16v12H98zM118 110h16v12h-16z" {...stroke} />
        </>,
      )}
      {part(
        2,
        <>
          <circle cx="180" cy="104" r="14" {...shape} />
          <circle cx="220" cy="104" r="14" {...shape} />
          <path d="M180 104l12-26h20l8 26M192 78l10 26h-22M212 78l4-10h8" {...stroke} />
          <rect x="172" y="58" width="22" height="16" rx="2" {...shape} />
        </>,
      )}
    </>
  ),
  "guest-list": (part) => (
    <>
      {part(
        0,
        <>
          <rect x="18" y="20" width="66" height="112" rx="6" {...shape} />
          <path d="M30 42h42M30 64h42M30 86h42M30 108h42" {...stroke} />
        </>,
      )}
      {part(
        1,
        <>
          <rect x="158" y="30" width="40" height="32" rx="3" {...shape} />
          <rect x="176" y="94" width="46" height="36" rx="3" {...shape} />
          <path d="M178 30v32M158 44h40M199 94v36M176 108h46M170 30c-8-10 6-14 8 0 2-14 16-10 8 0" {...stroke} />
        </>,
      )}
      {part(
        2,
        <>
          <path d="M84 42c30 0 40 4 74 4M84 64c40 2 50 46 92 48" {...stroke} strokeDasharray="5 6" />
          <circle cx="120" cy="45" r="8" {...shape} />
          <circle cx="128" cy="88" r="8" {...shape} />
        </>,
      )}
    </>
  ),
  receipt: (part) => (
    <>
      {part(
        0,
        <>
          <path d="M20 18h60v112l-10-7-10 7-10-7-10 7-10-7-10 7z" {...shape} />
          <path d="M32 40h36M32 56h36M32 72h24M32 96h36" {...stroke} />
        </>,
      )}
      {part(
        1,
        <>
          <rect x="100" y="30" width="46" height="88" rx="8" {...shape} />
          <circle cx="123" cy="60" r="8" {...stroke} />
          <path d="M110 86c4-12 22-12 26 0M116 106h14" {...stroke} />
        </>,
      )}
      {part(
        2,
        <>
          <rect x="166" y="44" width="58" height="52" rx="4" {...shape} />
          <path d="M178 44 195 22l17 22M178 62h34M178 78h20M195 96v34" {...stroke} />
        </>,
      )}
    </>
  ),
  wristband: (part) => (
    <>
      {part(
        0,
        <>
          <path d="M14 56h60v74H14zM10 40h68v16H10z" {...shape} />
          <circle cx="44" cy="80" r="10" {...stroke} />
          <path d="M26 112c4-18 32-18 36 0" {...stroke} />
        </>,
      )}
      {part(
        1,
        <>
          <ellipse cx="120" cy="80" rx="26" ry="32" {...shape} />
          <ellipse cx="120" cy="80" rx="16" ry="22" {...stroke} />
          <rect x="110" y="102" width="20" height="14" rx="3" {...shape} />
        </>,
      )}
      {part(
        2,
        <>
          <path d="M168 130V30h56v100" {...shape} />
          <path d="M168 84h56M168 104h56M184 30v100M208 30v100" {...stroke} />
        </>,
      )}
    </>
  ),
  turnstile: (part) => (
    <>
      {part(
        0,
        <>
          <path d="M26 52h60l-8 80H34z" {...shape} />
          <circle cx="48" cy="112" r="8" {...stroke} />
          <circle cx="65" cy="112" r="8" {...stroke} />
          <circle cx="56" cy="96" r="8" {...stroke} />
        </>,
      )}
      {part(
        1,
        <>
          <circle cx="56" cy="22" r="10" {...shape} />
          <path d="M56 38v18m-6-6 6 7 6-7" {...stroke} />
        </>,
      )}
      {part(
        2,
        <>
          <rect x="140" y="50" width="28" height="82" rx="4" {...shape} />
          <circle cx="168" cy="72" r="5" {...shape} />
          <path d="M173 72h46M168 78l24 38M172 66l26-32M146 64h12" {...stroke} />
        </>,
      )}
    </>
  ),
  "assembly-line": (part) => (
    <>
      {part(
        0,
        <>
          <rect x="14" y="104" width="212" height="18" rx="9" {...shape} />
          <circle cx="24" cy="113" r="4" {...stroke} />
          <circle cx="88" cy="113" r="4" {...stroke} />
          <circle cx="152" cy="113" r="4" {...stroke} />
          <circle cx="216" cy="113" r="4" {...stroke} />
          <rect x="26" y="78" width="30" height="24" rx="3" {...shape} />
        </>,
      )}
      {part(
        1,
        <>
          <rect x="98" y="74" width="34" height="28" rx="3" {...shape} />
          <circle cx="112" cy="44" r="18" {...shape} />
          <path d="M125 57l16 14M104 44l6 6 10-12" {...stroke} />
        </>,
      )}
      {part(
        2,
        <>
          <rect x="180" y="74" width="34" height="28" rx="3" {...shape} />
          <path d="M214 60c0-34-44-34-44-4m-9-8 9 10 10-8" {...stroke} />
        </>,
      )}
    </>
  ),
  blueprint: (part) => (
    <>
      {part(
        0,
        <>
          <path d="M14 34h84v86H14z" {...shape} />
          <path d="M28 74 56 50l28 24v34H28zM48 108V88h16v20M14 44h84" {...stroke} />
        </>,
      )}
      {part(
        1,
        <>
          <path d="M126 62 151 40l25 22v30h-50zM184 100l20-18 20 18v30h-40z" {...shape} />
          <path d="M144 92V74h14v18M198 130v-16h12v16" {...stroke} />
        </>,
      )}
      {part(
        2,
        <>
          <rect x="186" y="34" width="38" height="24" rx="4" {...shape} />
          <path d="M205 58v18M200 41v10M212 41h-5v4h5v6h-5" {...stroke} />
        </>,
      )}
    </>
  ),
  "cash-machine": (part) => (
    <>
      {part(
        0,
        <>
          <circle cx="34" cy="48" r="14" {...shape} />
          <path d="M12 128V96c0-26 44-26 44 0v32M56 92l22-10" {...shape} />
        </>,
      )}
      {part(
        1,
        <>
          <rect x="88" y="26" width="62" height="106" rx="6" {...shape} />
          <path d="M98 38h42v26H98zM100 76h8M115 76h8M130 76h8M100 88h8M115 88h8M130 88h8M100 110h38" {...stroke} />
        </>,
      )}
      {part(
        2,
        <>
          <rect x="166" y="46" width="60" height="72" rx="6" {...shape} />
          <circle cx="196" cy="82" r="16" {...stroke} />
          <path d="M196 66v32M180 82h32M176 118v10M216 118v10" {...stroke} />
        </>,
      )}
    </>
  ),
  "travel-adapter": (part) => (
    <>
      {part(
        0,
        <>
          <rect x="34" y="54" width="42" height="42" rx="8" {...shape} />
          <path d="M76 66h16M76 84h16M34 75C14 75 24 116 8 120" {...stroke} />
        </>,
      )}
      {part(
        1,
        <>
          <rect x="104" y="46" width="44" height="58" rx="8" {...shape} />
          <path d="M112 66h8M112 84h8M148 60h14M148 75h14M148 90h14" {...stroke} />
        </>,
      )}
      {part(
        2,
        <>
          <rect x="178" y="36" width="50" height="78" rx="8" {...shape} />
          <path d="M194 60h18M194 75h18M194 90h18" {...stroke} />
        </>,
      )}
    </>
  ),
  newsletter: (part) => (
    <>
      {part(
        0,
        <>
          <rect x="12" y="38" width="62" height="78" rx="4" {...shape} />
          <path d="M22 52h42M22 66h18v18H22zM48 68h16M48 80h16M22 96h42M22 106h30" {...stroke} />
        </>,
      )}
      {part(
        1,
        <>
          <rect x="92" y="28" width="54" height="94" rx="4" {...shape} />
          <path d="M102 46h6M116 46h20M102 64h6M116 64h20M102 82h6M116 82h20M102 100h6M116 100h20" {...stroke} />
        </>,
      )}
      {part(
        2,
        <>
          <path d="M170 34h44v26h-44zM170 96h44v26h-44z" {...shape} />
          <path d="M170 34l22 16 22-16M170 96l22 16 22-16M146 62l18-12M146 88l18 16" {...stroke} />
        </>,
      )}
    </>
  ),
};
