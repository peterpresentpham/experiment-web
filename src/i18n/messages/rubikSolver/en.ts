import type { TRubikSolverMessages } from './type';

export const rubikSolverEn: TRubikSolverMessages = {
  title: 'Rubik solver',
  metaTitle: 'Online Rubik cube 3x3 solver',
  description:
    'Paint your scrambled 3x3 cube, or scan it with the camera, and watch a solution of about 20 moves in 3D.',
  breadcrumb: 'solver',
  intro:
    'Paint every sticker of your cube (or scan it with the camera), then press Solve. The solver finds a solution of about 20 moves, which plays on the 3D cube below.',
  hold: 'Hold the cube with yellow on top and green in front, as in the guide. The centres never move, so they are fixed.',
  colors: { U: 'yellow', D: 'white', F: 'green', B: 'blue', R: 'orange', L: 'red' },
  palette: 'Paint colour',
  sticker: (color, face, index) => `${face} face, sticker ${index + 1}: ${color}`,
  solve: 'Solve',
  solving: 'Solving…',
  scramble: 'Random scramble',
  reset: 'Reset',
  scan: 'Scan with camera',
  solved: 'The cube is already solved.',
  solution: (moves) => `Solution: ${moves} moves`,
  uncertain:
    'Stickers with a dashed border were hard to tell apart in the pictures: check them against your cube.',
  failed: 'The solver could not start. Reload the page and try again.',
  errors: {
    colorCount: (color, count) => `There are ${count} ${color} stickers; every colour has 9.`,
    center: 'A centre has the wrong colour.',
    invalidPiece: 'The marked piece has a colour combination no real piece has.',
    duplicatePiece: 'The marked pieces are the same piece twice.',
    cornerTwist:
      'A corner is twisted in place: no turns reach this state. Check the corner stickers, or take the corner out and put it back correctly.',
    edgeFlip: 'An edge is flipped in place: no turns reach this state. Check the edge stickers.',
    parity:
      'Two pieces are swapped: no turns reach this state. Check that the stickers were painted in the right places.',
  },
  scanner: {
    title: 'Scan the cube',
    step: (index, total) => `Face ${index} of ${total}`,
    faces: {
      F: 'Green facing the camera, yellow on top.',
      R: 'Orange facing the camera, yellow on top.',
      B: 'Blue facing the camera, yellow on top.',
      L: 'Red facing the camera, yellow on top.',
      U: 'Yellow facing the camera, blue on top.',
      D: 'White facing the camera, green on top.',
    },
    capture: 'Capture',
    retake: 'Retake the previous face',
    cancel: 'Cancel',
    starting: 'Starting the camera…',
    cameraError:
      'The camera is not available. Allow camera access in the browser, or paint the colours by hand.',
    privacy: 'Pictures are read on this device only and never uploaded.',
  },
};
