import type { Face } from 'src/lib/cube/cube';

export type TRubikSolverMessages = {
  title: string;
  metaTitle: string;
  description: string;
  breadcrumb: string;
  intro: string;
  hold: string;
  colors: Record<Face, string>;
  palette: string;
  sticker: (color: string, face: string, index: number) => string;
  solve: string;
  solving: string;
  scramble: string;
  reset: string;
  scan: string;
  solved: string;
  solution: (moves: number) => string;
  uncertain: string;
  failed: string;
  errors: {
    colorCount: (color: string, count: number) => string;
    center: string;
    invalidPiece: string;
    duplicatePiece: string;
    cornerTwist: string;
    edgeFlip: string;
    parity: string;
  };
  scanner: {
    title: string;
    step: (index: number, total: number) => string;
    /** How to hold the cube for each face, by the face's colour. */
    faces: Record<Face, string>;
    capture: string;
    retake: string;
    cancel: string;
    starting: string;
    cameraError: string;
    privacy: string;
  };
};
