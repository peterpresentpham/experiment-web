import type { TMermaidMessages } from './type';

export const mermaidEn: TMermaidMessages = {
  meta: {
    title: 'Free online Mermaid diagram editor',
    description:
      'Draw Mermaid diagrams by dragging on the drawing or writing code, with pages, docs per diagram and export to SVG, PNG, Markdown and Word. Free, no account.',
  },
  title: 'Mermaid editor',
  templates: {
    label: 'New from template',
    names: {
      blank: 'Empty flowchart',
      blankSequence: 'Empty sequence diagram',
      flowchart: 'Flowchart',
      sequence: 'Sequence',
      class: 'Class',
      er: 'Entity relationship',
      state: 'State',
      gantt: 'Gantt',
    },
    code: {
      blank: 'flowchart TD\n',
      blankSequence: 'sequenceDiagram\n    autonumber\n',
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
    export: 'Export',
    formats: {
      svg: 'SVG (this page)',
      png: 'PNG (this page)',
      md: 'MD (all pages)',
      docx: 'DOCX (all pages, diagrams as images)',
    },
    undo: 'Undo',
    redo: 'Redo',
    share: 'Copy link',
  },
  share: {
    copied: 'Link copied',
    failed: 'Could not copy the link',
    broken: 'This shared link is damaged',
    opened: 'Opened the shared diagram in a new tab',
    tabName: 'From link',
  },
  shortcuts: {
    title: 'Shortcuts and gestures',
    groups: [
      {
        title: 'Shapes and frames',
        items: [
          ['Click', 'Select a shape, frame or link'],
          ['Double click empty space', 'Add a shape'],
          ['Double click in a frame', 'Add a shape to the frame'],
          ['Double click a shape / frame title / link', 'Edit its text in place'],
          ['Drag shape into a frame', 'Move it in, wherever in the frame it is dropped'],
          ['Drag shape onto a neighbour', 'Reorder: drop on its first or second half'],
          ['← → ↑ ↓', 'Swap the selected shape with its neighbour'],
          ['Drag shape out of a frame', 'Move it out of the frame'],
          ['Drag the dot on a shape', 'Link to another shape or frame'],
          ['Drag the dot to empty space', 'Add a shape already linked'],
          ['Shift click', 'Add a shape or frame to the selection, or take it out'],
          ['Shift drag on background', 'Select the shapes in a rectangle'],
          ['Select shapes → Make a group', 'An area around them. Groups sharing members overlap'],
          ['Drag a shape into a group area', 'Add a member'],
          ['Drag the dot onto a group area', 'Link a shape to the whole group'],
          ['Click a group name', 'Rename, recolour or delete the group'],
          ['⌘ D / Ctrl D', 'Duplicate the selected shape or frame'],
          ['Delete / Backspace', 'Delete the selection'],
          ['Esc', 'Deselect'],
          ['⌘ Z / Ctrl Z', 'Undo'],
          ['⌘ ⇧ Z / Ctrl Y', 'Redo'],
        ],
      },
      {
        title: 'While editing text',
        items: [
          ['Enter / Esc', 'Done'],
          ['Shift Enter', 'New line'],
          ['⌘ B / ⌘ I', 'Bold / italic for the selected text'],
          ['⌘ ⇧ , / ⌘ ⇧ .', 'Smaller / larger selected text'],
        ],
      },
      {
        title: 'Moving and zooming',
        items: [
          ['Drag background / scroll', 'Move the diagram'],
          ['⌘ scroll / Ctrl scroll / pinch', 'Zoom in or out'],
          ['Click the %', 'Fit the diagram in view'],
          ['⌘ F / Ctrl F', 'Search the text of the diagram'],
          ['Enter / Shift Enter', 'Next / previous match while searching'],
        ],
      },
      {
        title: 'Code box',
        items: [
          ['Tab', 'Indent'],
          ['Esc', 'Leave the code box'],
        ],
      },
      {
        title: 'Pages',
        items: [
          ['Double click name / F2', 'Rename the page'],
          ['Drag a tab / Alt ← →', 'Reorder pages'],
          ['⌘S / Ctrl+S', 'Save to a file'],
        ],
      },
    ],
  },
  pages: {
    tidying: 'Tidying the code…',
    drawing: (done, total) => `Drawing diagram ${done} of ${total}…`,
    label: 'Pages',
    name: (index) => `Page ${index}`,
    add: 'Add page',
    rename: 'Rename page',
    tabHint: 'Drag to reorder, double-click to rename',
    duplicate: 'Duplicate page',
    copyName: (name) => `${name} (copy)`,
    close: (name) => `Delete page ${name}`,
    confirmTitle: (name) => `Delete “${name}”?`,
    confirmText: 'The diagram and the docs on this page will be lost. This cannot be undone.',
    cancel: 'Cancel',
    remove: 'Delete page',
    openFile: 'Open file',
    fileName: 'diagrams',
    nothingFound: 'No Mermaid diagram found in this file',
    opened: (count) => `Opened ${count} pages`,
    project: {
      open: 'Open project',
      saveAs: 'Save as…',
      grant: (name) => `Reconnect ${name}`,
      retry: 'Save again',
      reloaded: (name) => `Loaded the newer version of ${name}`,
      failed: 'Could not write to the file',
      rewriteNote:
        'The editor writes this file in its own layout: each page is a heading, its diagram, then its docs. Text above a diagram moves below it. Continue?',
      conflict: {
        status: 'File changed elsewhere',
        title: (name) => `“${name}” was changed outside the editor`,
        text: 'Saving is paused so that nothing is overwritten. Which version do you want to keep?',
        useFile: 'Use the file',
        useEditor: 'Use what is in the editor',
        later: 'Decide later',
      },
      fileType: 'Markdown file',
    },
    save: {
      unsaved: 'Not saved to a file',
      changed: (name) => `Not saved to ${name}`,
      opened: (name) => `${name}: no changes`,
      downloaded: (name) => `Downloaded ${name}`,
      saving: 'Saving…',
      saved: (name) => `Saved to ${name}`,
      failed: (name) => `Could not save to ${name}`,
      detached: (name) => `Not connected to ${name}`,
      download: 'Download file',
    },
    replace: {
      title: 'The pages you have are not saved to a file',
      text: 'If the file you picked replaces them, the unsaved work is lost. This cannot be undone.',
      add: 'Add at the end',
      confirm: 'Replace the pages',
    },
    noAutosave: {
      label: 'No autosave',
      title: 'This browser does not save into your file',
      text: 'The editor can read a file you open, but not write back to it. When you are done, choose “Download file” (⌘S / Ctrl+S) and replace the old file with it.',
      other:
        'To have every edit saved into the file, open this page in Chrome or Edge on a computer.',
      brave: 'Brave can save into files, but has this turned off. To turn it on:',
      braveSteps: [
        'Choose “Download file” to keep your current work.',
        'Paste the address below into the address bar, choose Enabled, then Relaunch.',
        'Come back here, choose “Open project” and pick that file.',
      ],
      copyAddress: 'Copy address',
      copied: 'Address copied',
      close: 'Close',
    },
  },
  exportFailed: 'Could not export the diagram',
  sidePanel: { label: 'What the side panel shows', code: 'Code', docs: 'Docs' },
  docs: {
    editor: 'Docs of this page',
    placeholder: 'Write about this diagram…',
    loading: 'Opening the docs…',
    toolbar: 'Formatting',
    style: 'Text style',
    text: 'Text',
    heading: (level) => `Heading ${level}`,
    bold: 'Bold (⌘B)',
    italic: 'Italic (⌘I)',
    strike: 'Strikethrough',
    code: 'Inline code',
    bullet: 'Bulleted list',
    ordered: 'Numbered list',
    task: 'Checklist',
    quote: 'Quote',
    codeBlock: 'Code block',
    link: 'Link',
    linkAddress: 'Link address',
    linkApply: 'Apply',
    linkRemove: 'Remove link',
    linkOpen: 'Open link',
    table: 'Insert table',
    addRow: 'Add row',
    addColumn: 'Add column',
    removeRow: 'Delete row',
    removeColumn: 'Delete column',
    removeTable: 'Delete table',
    raw: 'These docs contain something the editor cannot show (such as an image, HTML or a footnote), so they are edited as Markdown to keep it intact.',
  },
  editor: {
    label: 'Mermaid code',
    copy: 'Copy code',
    copied: 'Code copied',
    valid: 'Code is valid',
    invalid: (line) => (line ? `Error on line ${line}` : 'The code has an error'),
    checking: 'Drawing…',
    resize: 'Resize the code panel',
  },
  diagram: {
    newGroup: (index) => `Group ${index}`,
    groupAreas: {
      label: 'Group areas',
      hint: 'Draw groups as areas around their members. Off shows the code as it is: a group node with dotted links to its members',
    },
    nudge: {
      label: 'Move',
      left: 'Move left',
      right: 'Move right',
      up: 'Move up',
      down: 'Move down',
      none: 'There is no shape on that side to swap with',
      mixed: 'Only shapes in the same frame can be swapped. Drag them instead.',
    },
    title: 'Diagram',
    loading: 'Rendering',
    error: 'The code has an error, so the diagram shows the last good version.',
    search: {
      open: 'Search the diagram',
      placeholder: 'Search the diagram…',
      none: 'No match',
      next: 'Next match (Enter)',
      previous: 'Previous match (Shift Enter)',
      close: 'Close search (Esc)',
    },
    zoom: 'Zoom',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    fit: 'Fit',
    direction: 'Direction',
    directions: { TB: 'Top down', BT: 'Bottom up', LR: 'Left to right', RL: 'Right to left' },
    empty: 'Drag a shape here from the left, or click one.',
    hint: 'Drag a shape into a frame to move it · Drag the dot on a shape to link · Drag a frame by its title',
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
      linked: 'These two are linked, so the arrow sets their order',
      before: (name) => `Place before “${name}”`,
      after: (name) => `Place after “${name}”`,
      join: (group) => `Add to “${group}”`,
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
    transparent: 'Transparent',
    groupMany: 'Make a group',
    member: 'member',
    joinGroup: (name) => `Add to “${name}”`,
    leaveGroup: (name) => `Take out of “${name}”`,
    frameMany: 'Put in a new frame',
    border: 'Border',
    borders: { solid: 'Solid border', dashed: 'Dashed border', dotted: 'Dotted border' },
    editText: 'Edit text',
    bold: 'Bold (⌘B)',
    italic: 'Italic (⌘I)',
    smaller: 'Smaller text (⌘⇧,)',
    larger: 'Larger text (⌘⇧.)',
    selectedCount: (count) => `${count} selected`,
    duplicateMany: 'Duplicate',
    removeMany: 'Delete the selection',
    arrangements: { row: 'Row', column: 'Column' },
    arrangeBlocked:
      'Something in this frame is linked to the outside, so Mermaid lays it out itself. Remove that link to choose.',
    duplicate: 'Duplicate (⌘D / Ctrl+D)',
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
  sequence: {
    palette: 'Add a column',
    kinds: { participant: 'System', actor: 'Person' },
    add: (name) => `Add a ${name.toLowerCase()} column (click or drag onto the diagram)`,
    newColumn: { participant: 'System', actor: 'User' },
    autonumber: 'Numbers',
    autonumberHint: 'Number the steps 1, 2, 3…',
    hint: "Drag from a column's line to another column to add a step · Drag a column's name to move it · Drag a step up or down to reorder · Double-click to edit text",
    empty: 'Click "System" or "Person" on the left to add the first column',
    newStep: 'New step',
    replyText: 'Result',
    newNote: 'Note',
    newSection: 'Otherwise',
    columnName: 'Column name',
    kind: 'Column kind',
    moveLeft: 'Move column left',
    moveRight: 'Move column right',
    connect: 'Add a step to…',
    connecting: 'Click the column that receives this step',
    removeColumn: 'Delete the column and its steps',
    stepText: 'Step text',
    arrow: 'Arrow',
    arrows: {
      '->>': 'Call →',
      '-->>': 'Return ⇢',
      '->': 'Solid, no head',
      '-->': 'Dashed, no head',
      '-x': 'Failure ✕',
      '--x': 'Failure, dashed ✕',
      '-)': 'Async',
      '--)': 'Async, dashed',
      '<<->>': 'Both ways',
      '<<-->>': 'Both ways, dashed',
    },
    reverse: 'Reverse',
    up: 'Move up (↑)',
    down: 'Move down (↓)',
    reply: 'Reply',
    note: 'Note',
    wrap: 'Wrap in a block',
    blocks: {
      loop: 'Loop',
      alt: 'Alternatives (alt)',
      opt: 'Optional (opt)',
      par: 'Parallel (par)',
      critical: 'Critical',
      break: 'Break',
      rect: 'Highlight (rect)',
    },
    blockKind: 'Block kind',
    blockText: 'Condition or block name',
    addSection: 'Add a branch',
    sectionText: 'Branch condition',
    noteText: 'Note text',
    remove: 'Delete (Delete)',
    removeBlock: 'Remove the block, keep its steps',
    close: 'Close (Esc)',
    unsupported: (line, text) =>
      `Line ${line} (${text}) cannot be edited with the tools yet, so this diagram is edited as code.`,
  },
};
