'use client';

import { Download, FolderOpen, Save } from 'lucide-react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import ConflictDialog from './ConflictDialog';
import NoAutosaveDialog from './NoAutosaveDialog';
import ReplaceDialog from './ReplaceDialog';
import RewriteDialog, { useRewriteChoice } from './RewriteDialog';
import SaveStatus from './SaveStatus';
import useDiagramFile from './useDiagramFile';
import useOpenChoice from './useOpenChoice';
import useProjectFile from './useProjectFile';
import useSaveShortcut from './useSaveShortcut';
import useSaveStatus from './useSaveStatus';

/**
 * With file access, a project file stays open and takes each edit. Other browsers open a copy and
 * download it again. Either way the status tells whether the pages are in a file.
 */
export default function FileActions() {
  const { pages } = useMessages(mermaidMessages);
  const project = useProjectFile();
  const copy = useDiagramFile();
  const { question, ask } = useOpenChoice();
  const rewrite = useRewriteChoice();
  const { state, isUnsaved, fileName } = useSaveStatus(project);
  useSaveShortcut(() => void (project.isSupported ? project.save() : copy.save()));

  /** Saved pages can be opened again, so they give way without a question. */
  const choose = async (canAdd: boolean) => (isUnsaved ? ask(canAdd) : 'replace');
  const toSave = state == 'unsaved' ? 'default' : 'outline';

  return (
    <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-1">
      {/* Until the last file is looked up, "not saved" could be wrong. */}
      {(project.isReady || !project.isSupported) && (
        <SaveStatus state={state} isUnsaved={isUnsaved} fileName={fileName} />
      )}
      {project.isSupported ? (
        <>
          {state == 'needsAccess' && (
            <Button size="sm" className="h-7" onClick={() => void project.save()}>
              {pages.project.grant(fileName ?? '')}
            </Button>
          )}
          {state == 'failed' && (
            <Button size="sm" className="h-7" onClick={() => void project.save()}>
              {pages.project.retry}
            </Button>
          )}
          {state == 'conflict' && (
            <ConflictDialog
              key={project.conflicts}
              fileName={fileName ?? ''}
              onUseFile={() => void project.takeFile()}
              onUseEditor={() => void project.keepEditor()}
            />
          )}
          <Button
            size="sm"
            variant="outline"
            className="h-7"
            onClick={() =>
              void project.open(async () => (await choose(false)) == 'replace', rewrite.ask)
            }
          >
            <FolderOpen /> {pages.project.open}
          </Button>
          <Button size="sm" variant={toSave} className="h-7" onClick={() => void project.saveAs()}>
            <Save /> {pages.project.saveAs}
          </Button>
        </>
      ) : (
        <>
          <NoAutosaveDialog />
          <Button size="sm" variant={toSave} className="h-7" onClick={() => void copy.save()}>
            <Download /> {pages.save.download}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-7"
            onClick={() => copy.open(() => choose(true))}
          >
            <FolderOpen /> {pages.openFile}
          </Button>
        </>
      )}
      <ReplaceDialog question={question} />
      <RewriteDialog answer={rewrite.answer} />
    </div>
  );
}
