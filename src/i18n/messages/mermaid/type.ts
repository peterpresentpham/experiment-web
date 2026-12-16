import type { TNodeColor } from 'src/services/mermaid/flowchart.style';
import { TFlowDirection, TFlowLine, TFlowShape, TFlowTip } from 'src/types/mermaid.type';

export type TMermaidTemplate =
  'blank' | 'flowchart' | 'sequence' | 'class' | 'er' | 'state' | 'gantt';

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
    formats: { svg: string; png: string; md: string };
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
    label: string;
    name: (index: number) => string;
    add: string;
    rename: string;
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
      saved: (name: string) => string;
      saving: string;
      grant: (name: string) => string;
      failed: string;
      replaceWork: string;
      rewriteNote: string;
      fileType: string;
    };
  };
  exportFailed: string;
  editor: {
    title: string;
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
    zoomIn: string;
    zoomOut: string;
    fit: string;
    direction: string;
    directions: Record<TFlowDirection, string>;
    empty: string;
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
};
