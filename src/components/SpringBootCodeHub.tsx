import React, { useState, useEffect } from "react";
import { Code2, Copy, Check, Download, FileCode, FolderTree, ChevronRight } from "lucide-react";
import { JavaCodeFile } from "../types";

export const SpringBootCodeHub: React.FC = () => {
  const [fileList, setFileList] = useState<JavaCodeFile[]>([]);
  const [selectedFilePath, setSelectedFilePath] = useState<string>("pom.xml");
  const [fileContent, setFileContent] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/code-files")
      .then(res => res.json())
      .then(data => setFileList(data || []))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (!selectedFilePath) return;
    setLoading(true);
    fetch(`/api/code-file?path=${encodeURIComponent(selectedFilePath)}`)
      .then(res => res.json())
      .then(data => setFileContent(data.content || "// Unable to load content"))
      .catch(err => setFileContent("// Error loading file: " + err.message))
      .finally(() => setLoading(false));
  }, [selectedFilePath]);

  const handleCopy = () => {
    navigator.clipboard.writeText(fileContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = () => {
    const filename = selectedFilePath.split("/").pop() || "file.txt";
    const blob = new Blob([fileContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const categories = Array.from(new Set(fileList.map(f => f.category)));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Code2 className="w-6 h-6 text-secondary" />
              Spring Boot 3 Code Explorer
            </h1>
            <p className="text-sm text-text-light mt-1">
              Browse and inspect complete Java Spring Boot backend source files.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={handleCopy} className="btn btn-outline text-xs">
              {copied ? <Check className="w-4 h-4 text-secondary" /> : <Copy className="w-4 h-4" />}
              {copied ? "Copied!" : "Copy"}
            </button>
            <button onClick={handleDownloadFile} className="btn btn-secondary text-xs">
              <Download className="w-4 h-4" />
              Download
            </button>
          </div>
        </div>
      </div>

      {/* Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* File Tree */}
        <div className="lg:col-span-4 card max-h-[750px] overflow-y-auto">
          <h2 className="text-xs font-bold uppercase tracking-wider text-text-light mb-3 flex items-center gap-2 border-b border-border pb-2">
            <FolderTree className="w-4 h-4 text-secondary" />
            Project Explorer
          </h2>

          <div className="space-y-4">
            {categories.map((category) => {
              const filesInCategory = fileList.filter(f => f.category === category);
              return (
                <div key={category} className="space-y-1">
                  <span className="text-[11px] font-semibold text-text-lighter uppercase tracking-wider block px-2">
                    {category}
                  </span>
                  {filesInCategory.map((file) => {
                    const isSelected = file.path === selectedFilePath;
                    const fileName = file.path.split("/").pop();
                    return (
                      <button
                        key={file.path}
                        onClick={() => setSelectedFilePath(file.path)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between transition-all font-mono ${
                          isSelected
                            ? "bg-secondary/20 text-secondary font-bold border border-secondary/30"
                            : "hover:bg-surface-hover"
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <FileCode className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-secondary" : "text-text-lighter"}`} />
                          <span className="truncate">{fileName}</span>
                        </span>
                        {isSelected && <ChevronRight className="w-3.5 h-3.5 text-secondary shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Code Viewer */}
        <div className="lg:col-span-8 card flex flex-col overflow-hidden p-0">
          {/* File Header */}
          <div className="bg-background px-5 py-3 border-b border-border flex items-center justify-between">
            <span className="text-xs font-mono font-medium flex items-center gap-2">
              <FileCode className="w-4 h-4 text-secondary" />
              {selectedFilePath}
            </span>
            <span className="text-[10px] bg-surface text-text-light px-2 py-0.5 rounded-lg border border-border">
              {selectedFilePath.endsWith(".java")
                ? "Java Source"
                : selectedFilePath.endsWith(".xml")
                ? "Maven Config"
                : "Properties"}
            </span>
          </div>

          {/* Content */}
          <div className="p-5 font-mono text-xs overflow-x-auto max-h-[680px] leading-relaxed">
            {loading ? (
              <div className="py-20 text-center text-text-lighter animate-pulse">
                Loading source code...
              </div>
            ) : (
              <pre className="whitespace-pre">{fileContent}</pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};