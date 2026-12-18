'use client';

import { FolderOpen, Save } from 'lucide-react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import ConflictDialog from './ConflictDialog';
import useDiagramFile from './useDiagramFile';
import useProjectFile from './useProjectFile';

/**
 * With file access, a project file stays open and takes each edit. Other browsers can still open
 * a file and download one.
 */
export default function FileActions() {
  const { pages } = useMessages(mermaidMessages);
  const project = useProjectFile();
  const { open } = useDiagramFile();

  if (!project.isSupported) {
    return (
      <>
        <Button size="sm" variant="outline" className="ml-auto h-7" onClick={open}>
          <FolderOpen /> {pages.openFile}
        </Button>
      </>
    );
  }

  return (
    <>
      {project.name &&
        (project.status == 'needsAccess' ? (
          <Button size="sm" className="ml-auto h-7" onClick={() => void project.grant()}>
            {pages.project.grant(project.name)}
          </Button>
        ) : project.status == 'conflict' ? (
          <ConflictDialog
            fileName={project.name}
            onUseFile={() => void project.takeFile()}
            onUseEditor={() => void project.keepEditor()}
          />
        ) : (
          <span className="ml-auto truncate text-xs text-muted-foreground" role="status">
            {project.status == 'saving' ? pages.project.saving : pages.project.saved(project.name)}
          </span>
        ))}
      <Button
        size="sm"
        variant="outline"
        className={project.name ? 'h-7' : 'ml-auto h-7'}
        onClick={() => void project.open()}
      >
        <FolderOpen /> {pages.project.open}
      </Button>
      <Button size="sm" variant="outline" className="h-7" onClick={() => void project.saveAs()}>
        <Save /> {pages.project.saveAs}
      </Button>
    </>
  );
}
