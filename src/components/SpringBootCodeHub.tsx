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
    <div className="space-y-8 animate-fade-in">

      <div className="card">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="page-title flex items-center gap-3">
              <Code2 className="w-6 h-6" strokeWidth={1.5} style={{ color: "var(--accent)" }} />
              Spring Boot Code Explorer
            </h1>
            <p className="page-subtitle">Browse Java backend source files</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleCopy} className="btn btn-ghost">
              <span className="flex items-center gap-2">
                {copied ? <Check className="w-3.5 h-3.5" strokeWidth={1.5} /> : <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />}
                {copied ? "Copied" : "Copy"}
              </span>
            </button>
            <button onClick={handleDownloadFile} className="btn btn-secondary">
              <span className="flex items-center gap-2">
                <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
                Download
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* File Tree */}
        <div className="lg:col-span-4 card max-h-[750px] overflow-y-auto">
          <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--text-secondary)] mb-4 flex items-center gap-2 pb-3 border-b border-[var(--border)]" style={{ fontFamily: "var(--font-body)" }}>
            <FolderTree className="w-4 h-4" strokeWidth={1.5} style={{ color: "var(--accent)" }} />
            Project Explorer
          </h2>

          <div className="space-y-5">
            {categories.map((category) => {
              const filesInCategory = fileList.filter(f => f.category === category);
              return (
                <div key={category} className="space-y-1">
                  <span className="text-[10px] font-medium text-[var(--text-tertiary)] uppercase tracking-[0.2em] block px-2" style={{ fontFamily: "var(--font-body)" }}>
                    {category}
                  </span>
                  {filesInCategory.map((file) => {
                    const isSelected = file.path === selectedFilePath;
                    const fileName = file.path.split("/").pop();
                    return (
                      <button
                        key={file.path}
                        onClick={() => setSelectedFilePath(file.path)}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-all duration-500 border-l-2
                          ${isSelected
                            ? "border-[var(--accent)] text-[var(--text)] bg-[var(--bg)]"
                            : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--bg)]/50"
                          }`}
                        style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace", fontSize: "0.75rem" }}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <FileCode className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-[var(--accent)]" : "text-[var(--text-tertiary)]"}`} strokeWidth={1.5} />
                          <span className="truncate">{fileName}</span>
                        </span>
                        {isSelected && <ChevronRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} style={{ color: "var(--accent)" }} />}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Code Viewer */}
        <div className="lg:col-span-8 card flex flex-col overflow-hidden" style={{ padding: 0 }}>
          <div className="px-5 py-3 border-b border-[var(--border)] bg-[var(--bg-secondary)] flex items-center justify-between">
            <span className="text-xs tracking-[0.04em] font-medium text-[var(--text)] flex items-center gap-2" style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>
              <FileCode className="w-4 h-4" strokeWidth={1.5} style={{ color: "var(--accent)" }} />
              {selectedFilePath}
            </span>
            <span className="text-[10px] tracking-[0.15em] uppercase font-medium px-2 py-0.5 border border-[var(--border)] text-[var(--text-secondary)]" style={{ fontFamily: "var(--font-body)", background: "var(--bg)" }}>
              {selectedFilePath.endsWith(".java")
                ? "Java Source"
                : selectedFilePath.endsWith(".xml")
                ? "Maven Config"
                : "Properties"}
            </span>
          </div>

          <div className="p-5 overflow-x-auto max-h-[680px] leading-relaxed" style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace", fontSize: "0.75rem", color: "var(--text-secondary)" }}>
            {loading ? (
              <div className="py-20 text-center text-[var(--text-tertiary)]">
                <p style={{ fontFamily: "var(--font-body)" }} className="text-xs tracking-[0.08em]">Loading source code...</p>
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
