import type { TMermaidMessages } from './type';

export const mermaidEn: TMermaidMessages = {
  meta: {
    title: 'Mermaid editor',
    description:
      'Draw Mermaid diagrams online by dragging shapes or writing code. Free, no account needed.',
  },
  title: 'Mermaid editor',
  templates: {
    label: 'New from template',
    names: {
      blank: 'Empty flowchart',
      flowchart: 'Flowchart',
      sequence: 'Sequence',
      class: 'Class',
      er: 'Entity relationship',
      state: 'State',
      gantt: 'Gantt',
    },
    code: {
      blank: 'flowchart TD\n',
      flowchart: `flowchart TD
    start(["Start"])
    check{"Signed in?"}
    home["Show the dashboard"]
    login["Show the sign-in page"]
    start --> check
    check -->|"Yes"| home
    check -->|"No"| login
    login --> check
`,
      sequence: `sequenceDiagram
    actor User
    participant App
    participant API
    User->>App: Open the page
    App->>API: GET /profile
    API-->>App: 200 OK
    App-->>User: Show the profile
`,
      class: `classDiagram
    class Animal {
        +String name
        +eat()
    }
    class Dog {
        +bark()
    }
    Animal <|-- Dog
`,
      er: `erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE_ITEM : contains
    CUSTOMER {
        string id PK
        string name
    }
`,
      state: `stateDiagram-v2
    [*] --> Idle
    Idle --> Running : start
    Running --> Idle : stop
    Running --> [*] : fail
`,
      gantt: `gantt
    title Release plan
    dateFormat YYYY-MM-DD
    section Build
    Design    :done, design, 2026-01-05, 5d
    Develop   :active, dev, after design, 10d
    section Ship
    Test      :test, after dev, 5d
    Release   :milestone, after test, 0d
`,
    },
  },
  actions: {
    undo: 'Undo',
    redo: 'Redo',
    share: 'Copy link',
    downloadSvg: 'SVG',
    downloadPng: 'PNG',
  },
  share: {
    copied: 'Link copied',
    failed: 'Could not copy the link',
    broken: 'This shared link is damaged',
    opened: 'Opened the shared diagram in a new tab',
    tabName: 'From link',
  },
  pages: {
    label: 'Pages',
    name: (index) => `Page ${index}`,
    add: 'Add page',
    rename: 'Rename page',
    duplicate: 'Duplicate page',
    copyName: (name) => `${name} (copy)`,
    close: (name) => `Delete page ${name}`,
    confirmTitle: (name) => `Delete “${name}”?`,
    confirmText: 'The diagram on this page will be lost. This cannot be undone.',
    cancel: 'Cancel',
    remove: 'Delete page',
    saveFile: 'Save file',
    openFile: 'Open file',
    fileName: 'diagrams',
    nothingFound: 'No Mermaid diagram found in this file',
    opened: (count) => `Opened ${count} pages`,
    project: {
      open: 'Open project',
      saveAs: 'Save as…',
      saved: (name) => `Saving to ${name}`,
      saving: 'Saving…',
      grant: (name) => `Allow saving to ${name}`,
      failed: 'Could not write to the file',
      replaceWork: 'Opening a project replaces the pages you have, and cannot be undone. Continue?',
      rewriteNote:
        'This file has content besides the Mermaid diagrams. Once it saves itself, only the diagrams stay. Continue?',
      fileType: 'Markdown file',
    },
  },
  exportFailed: 'Could not export the diagram',
  editor: {
    title: 'Code',
    label: 'Mermaid code',
    copy: 'Copy code',
    copied: 'Code copied',
    valid: 'Code is valid',
    invalid: (line) => (line ? `Error on line ${line}` : 'The code has an error'),
    checking: 'Drawing…',
    resize: 'Resize the code panel',
  },
  diagram: {
    title: 'Diagram',
    loading: 'Rendering',
    error: 'The code has an error, so the diagram shows the last good version.',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    fit: 'Fit',
    direction: 'Direction',
    directions: { TB: 'Top down', BT: 'Bottom up', LR: 'Left to right', RL: 'Right to left' },
    empty: 'Drag a shape here from the left, or click one.',
    hint: 'Drag a shape onto another to link, into a frame to move it · Drag a frame by its title · Click to edit',
    codeOnly: 'This diagram type is edited as code.',
    unsupported: (line, text) =>
      `View only: editing here would lose part of line ${line} “${text}”. Edit the code instead.`,
    connecting: 'Click the shape to link to',
    cancel: 'Cancel',
    drag: {
      link: (to) => `Link to “${to}”`,
      moveIn: (frame) => `Move into “${frame}”`,
      moveOut: 'Take out of the frame',
      create: 'Create a linked shape',
      blocked: 'Mermaid cannot draw this',
    },
  },
  palette: {
    label: 'Shapes',
    add: (shape) => `Add ${shape}`,
    newNode: 'New step',
    frame: 'Frame',
    newFrame: 'New frame',
    names: {
      rect: 'Step',
      stadium: 'Start',
      diamond: 'Decision',
      cylinder: 'Data',
      leanRight: 'In/out',
      round: 'Rounded',
      circle: 'Circle',
      hexagon: 'Prepare',
      subroutine: 'Subroutine',
      doublecircle: 'End',
      asymmetric: 'Flag',
      leanLeft: 'Output',
      trapezoid: 'Trapezoid',
      trapezoidAlt: 'Inverted',
    },
  },
  panel: {
    label: 'Shape text',
    edgeLabel: 'Link text',
    frameTitle: 'Frame title',
    color: 'Colour',
    noColor: 'Default colour',
    colors: {
      blue: 'Blue',
      green: 'Green',
      yellow: 'Yellow',
      orange: 'Orange',
      red: 'Red',
      purple: 'Purple',
      gray: 'Grey',
    },
    frame: 'Inside frame',
    noFrame: 'No frame',
    direction: 'Direction inside',
    autoDirection: 'Automatic',
    addInside: 'Add shape inside',
    tip: 'Link end',
    tips: { none: 'No head', arrow: 'Arrow', circle: 'Circle', cross: 'Cross' },
    twoWay: 'Both ends',
    shorter: 'Shorter',
    longer: 'Longer',
    removeFrame: 'Remove frame, keep shapes',
    shape: 'Kind',
    addNext: 'Add next',
    connect: 'Link to…',
    line: 'Line',
    reverse: 'Reverse',
    remove: 'Delete',
    close: 'Close',
    shapes: {
      rect: 'Rectangle',
      round: 'Rounded',
      stadium: 'Pill',
      subroutine: 'Subroutine',
      cylinder: 'Database',
      circle: 'Circle',
      doublecircle: 'Double circle',
      asymmetric: 'Flag',
      diamond: 'Decision',
      hexagon: 'Hexagon',
      leanRight: 'Parallelogram',
      leanLeft: 'Parallelogram (reversed)',
      trapezoid: 'Trapezoid',
      trapezoidAlt: 'Inverted trapezoid',
    },
    lines: { solid: 'Solid', dotted: 'Dotted', thick: 'Thick', invisible: 'Hidden' },
  },
};
