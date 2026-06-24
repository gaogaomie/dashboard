import React, { useState } from "react";
import { LeftSidebar } from "./components/LeftSidebar";
import { CenterPanel } from "./components/CenterPanel";
import { RightSidebar } from "./components/RightSidebar";
import { SpaceType, FileNode } from "./types";

export default function App() {
  const [activeSpace, setActiveSpace] = useState<SpaceType>("knowledge");
  const [openFiles, setOpenFiles] = useState<FileNode[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"home" | "workspace">("home");

  const handleOpenFile = (file: FileNode) => {
    if (file.type !== "file") return;
    if (!openFiles.find((f) => f.id === file.id)) {
      setOpenFiles([...openFiles, file]);
    }
    setActiveFileId(file.id);
    setViewMode("workspace");
  };

  const handleCloseFile = (fileId: string) => {
    const newFiles = openFiles.filter((f) => f.id !== fileId);
    setOpenFiles(newFiles);
    if (activeFileId === fileId) {
      setActiveFileId(
        newFiles.length > 0 ? newFiles[newFiles.length - 1].id : null,
      );
    }
    if (newFiles.length === 0) {
      setViewMode("home");
    }
  };

  const handleCloseOthers = (fileId: string) => {
    const keep = openFiles.filter((f) => f.id === fileId);
    setOpenFiles(keep);
    setActiveFileId(fileId);
  };

  const handleCloseRight = (fileId: string) => {
    const idx = openFiles.findIndex((f) => f.id === fileId);
    if (idx !== -1) {
      const keep = openFiles.slice(0, idx + 1);
      setOpenFiles(keep);
      if (!keep.find((f) => f.id === activeFileId)) {
        setActiveFileId(fileId);
      }
    }
  };

  const handleCloseAll = () => {
    setOpenFiles([]);
    setActiveFileId(null);
    setViewMode("home");
  };

  return (
    <div className="flex h-screen w-full bg-[#f8fafc] overflow-hidden font-sans text-slate-800 selection:bg-indigo-100 selection:text-indigo-900">
      <LeftSidebar
        activeSpace={activeSpace}
        onSpaceChange={setActiveSpace}
        onOpenFile={handleOpenFile}
      />
      <CenterPanel
        openFiles={openFiles}
        activeFileId={activeFileId}
        onCloseFile={handleCloseFile}
        onSelectFile={setActiveFileId}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onReorderFiles={setOpenFiles}
        onCloseOthers={handleCloseOthers}
        onCloseRight={handleCloseRight}
        onCloseAll={handleCloseAll}
      />
      <RightSidebar />
    </div>
  );
}
