import type { TNodeColor } from 'src/services/mermaid/flowchart.style';
import {
  TFlowDirection,
  TFlowLine,
  TFlowShape,
  TFlowTip,
  TSeqArrow,
  TSeqBlockKind,
  TSeqKind,
} from 'src/types/mermaid.type';

export type TMermaidTemplate =
  'blank' | 'blankSequence' | 'flowchart' | 'sequence' | 'class' | 'er' | 'state' | 'gantt';

export type TMermaidMessages = {
  meta: { title: string; description: string };
  title: string;
  templates: {
    label: string;
    names: Record<TMermaidTemplate, string>;
    code: Record<TMermaidTemplate, string>;
  };
  actions: {
    export: string;
    formats: { svg: string; png: string; md: string; docx: string };
    undo: string;
    redo: string;
    share: string;
  };
  share: {
    copied: string;
    failed: string;
    broken: string;
    opened: string;
    tabName: string;
  };
  shortcuts: {
    title: string;
    groups: { title: string; items: [keys: string, action: string][] }[];
  };
  pages: {
    tidying: string;
    drawing: (done: number, total: number) => string;
    label: string;
    name: (index: number) => string;
    add: string;
    rename: string;
    tabHint: string;
    indent: string;
    outdent: string;
    subpages: (name: string, count: number) => string;
    menuHint: string;
    all: string;
    allCount: (count: number) => string;
    actions: (name: string) => string;
    addSub: string;
    addSubTo: (name: string) => string;
    moveInto: string;
    moveIntoTitle: (name: string) => string;
    toTop: string;
    back: string;
    noParent: string;
    toggle: (name: string) => string;
    duplicate: string;
    copyName: (name: string) => string;
    close: (name: string) => string;
    confirmTitle: (name: string) => string;
    confirmText: string;
    cancel: string;
    remove: string;
    openFile: string;
    fileName: string;
    nothingFound: string;
    opened: (count: number) => string;
    project: {
      open: string;
      saveAs: string;
      grant: (name: string) => string;
      retry: string;
      reloaded: (name: string) => string;
      failed: string;
      rewriteTitle: string;
      rewriteConfirm: string;
      rewriteNote: string;
      conflict: {
        status: string;
        title: (name: string) => string;
        text: string;
        useFile: string;
        useEditor: string;
        later: string;
      };
      fileType: string;
    };
    /** Whether the pages are in a file on the computer. */
    save: {
      unsaved: string;
      changed: (name: string) => string;
      opened: (name: string) => string;
      downloaded: (name: string) => string;
      saving: string;
      saved: (name: string) => string;
      failed: (name: string) => string;
      detached: (name: string) => string;
      download: string;
    };
    /** Asked before a file takes the place of unsaved pages. */
    replace: { title: string; text: string; add: string; confirm: string };
    noAutosave: {
      label: string;
      title: string;
      text: string;
      other: string;
      brave: string;
      braveSteps: string[];
      copyAddress: string;
      copied: string;
      close: string;
    };
  };
  exportFailed: string;
  sidePanel: { label: string; diagram: string; code: string; docs: string };
  notes: {
    label: (name: string) => string;
    placeholder: string;
    /** The heading of the notes section the docs get. */
    heading: string;
    mentions: string;
    show: string;
    sharedWith: (names: string) => string;
    savedOn: (page: string) => string;
    pageId: string;
    sharedId: string;
    share: string;
    shareHint: string;
    link: string;
    unshare: string;
    useExisting: string;
    alsoOn: string;
    onPage: (page: string) => string;
    openPage: (page: string) => string;
  };
  library: {
    open: string;
    title: string;
    hint: string;
    shared: string;
    copies: string;
    search: string;
    empty: string;
    here: string;
  };
  docs: {
    editor: string;
    placeholder: string;
    loading: string;
    toolbar: string;
    style: string;
    text: string;
    heading: (level: number) => string;
    bold: string;
    italic: string;
    strike: string;
    code: string;
    bullet: string;
    ordered: string;
    task: string;
    quote: string;
    codeBlock: string;
    link: string;
    linkAddress: string;
    linkApply: string;
    linkRemove: string;
    linkOpen: string;
    table: string;
    addRow: string;
    addColumn: string;
    removeRow: string;
    removeColumn: string;
    removeTable: string;
    raw: string;
  };
  editor: {
    label: string;
    copy: string;
    copied: string;
    valid: string;
    invalid: (line: number | null) => string;
    checking: string;
    resize: string;
  };
  diagram: {
    newGroup: (index: number) => string;
    groupAreas: { label: string; hint: string };
    nudge: {
      label: string;
      left: string;
      right: string;
      up: string;
      down: string;
      none: string;
      mixed: string;
    };
    title: string;
    loading: string;
    error: string;
    search: {
      open: string;
      placeholder: string;
      none: string;
      next: string;
      previous: string;
      close: string;
    };
    zoom: string;
    zoomIn: string;
    zoomOut: string;
    fit: string;
    direction: string;
    directions: Record<TFlowDirection, string>;
    empty: string;
    emptyTemplates: string;
    hint: string;
    codeOnly: string;
    unsupported: (line: number, text: string) => string;
    connecting: string;
    cancel: string;
    drag: {
      link: (to: string) => string;
      moveIn: (frame: string) => string;
      moveOut: string;
      create: string;
      blocked: string;
      linked: string;
      before: (name: string) => string;
      after: (name: string) => string;
      join: (group: string) => string;
    };
  };
  palette: {
    label: string;
    add: (shape: string) => string;
    newNode: string;
    frame: string;
    newFrame: string;
    names: Record<TFlowShape, string>;
  };
  panel: {
    transparent: string;
    groupMany: string;
    /** Label of the dotted link from a group to a member. */
    member: string;
    joinGroup: (name: string) => string;
    leaveGroup: (name: string) => string;
    frameMany: string;
    border: string;
    borders: { solid: string; dashed: string; dotted: string };
    editText: string;
    bold: string;
    italic: string;
    smaller: string;
    larger: string;
    selectedCount: (count: number) => string;
    duplicateMany: string;
    removeMany: string;
    arrangements: { row: string; column: string };
    arrangeBlocked: string;
    duplicate: string;
    label: string;
    edgeLabel: string;
    frameTitle: string;
    shape: string;
    color: string;
    noColor: string;
    colors: Record<TNodeColor, string>;
    frame: string;
    noFrame: string;
    direction: string;
    autoDirection: string;
    addNext: string;
    addInside: string;
    connect: string;
    line: string;
    tip: string;
    tips: Record<TFlowTip, string>;
    twoWay: string;
    shorter: string;
    longer: string;
    reverse: string;
    remove: string;
    removeFrame: string;
    close: string;
    shapes: Record<TFlowShape, string>;
    lines: Record<TFlowLine, string>;
  };
  sequence: {
    palette: string;
    kinds: Record<TSeqKind, string>;
    add: (name: string) => string;
    /** Text of a new column of each kind. */
    newColumn: Record<TSeqKind, string>;
    autonumber: string;
    autonumberHint: string;
    hint: string;
    empty: string;
    newStep: string;
    replyText: string;
    newNote: string;
    newSection: string;
    columnName: string;
    kind: string;
    moveLeft: string;
    moveRight: string;
    connect: string;
    connecting: string;
    removeColumn: string;
    stepText: string;
    arrow: string;
    arrows: Record<TSeqArrow, string>;
    reverse: string;
    up: string;
    down: string;
    reply: string;
    note: string;
    wrap: string;
    blocks: Record<TSeqBlockKind, string>;
    blockKind: string;
    blockText: string;
    addSection: string;
    sectionText: string;
    noteText: string;
    remove: string;
    removeBlock: string;
    close: string;
    unsupported: (line: number, text: string) => string;
  };
};
