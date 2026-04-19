"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import { useEffect, useState } from "react";
import { useLegalDoc, useLegalHistory } from "@/hooks/useLegalDoc";
import {
  LegalContentScope,
  LegalContentType,
  ContentVersion,
} from "@/service/legalService";
import { useToast } from "@/context/ToastContex";
import { ChevronDownIcon } from "@/icons";

const SCOPES: { scope: LegalContentScope; label: string }[] = [
  { scope: "app", label: "App" },
  { scope: "voucher", label: "Voucher" },
  { scope: "seller_registration", label: "Seller Registration" },
];

const TYPES: { type: LegalContentType; label: string }[] = [
  { type: "tnc", label: "Terms & Conditions" },
  { type: "privacy_policy", label: "Privacy Policy" },
];

// ---------------------------------------------------------------------------
// Toolbar
// ---------------------------------------------------------------------------
function ToolbarBtn({
  active,
  onClick,
  children,
  title,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onMouseDown={(e) => {
        e.preventDefault();
        onClick();
      }}
      className={`rounded px-2 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-4 focus:ring-brand-500/10 ${
        active
          ? "bg-brand-500 text-white"
          : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/10"
      }`}
    >
      {children}
    </button>
  );
}

function Toolbar({ editor }: { editor: ReturnType<typeof useEditor> }) {
  if (!editor) return null;
  return (
    <div className="flex flex-wrap gap-1 border-b border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-700 dark:bg-white/[0.03]">
      <ToolbarBtn active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()} title="Bold">B</ToolbarBtn>
      <ToolbarBtn active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()} title="Italic"><em>I</em></ToolbarBtn>
      <ToolbarBtn active={editor.isActive("underline")} onClick={() => editor.chain().focus().toggleUnderline().run()} title="Underline"><u>U</u></ToolbarBtn>
      <span className="mx-1 border-r border-gray-200 dark:border-gray-700" />
      <ToolbarBtn active={editor.isActive("heading", { level: 1 })} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} title="Heading 1">H1</ToolbarBtn>
      <ToolbarBtn active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} title="Heading 2">H2</ToolbarBtn>
      <ToolbarBtn active={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} title="Heading 3">H3</ToolbarBtn>
      <span className="mx-1 border-r border-gray-200 dark:border-gray-700" />
      <ToolbarBtn active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()} title="Bullet list">• List</ToolbarBtn>
      <ToolbarBtn active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()} title="Ordered list">1. List</ToolbarBtn>
      <span className="mx-1 border-r border-gray-200 dark:border-gray-700" />
      <ToolbarBtn onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()} title="Clear formatting">✕</ToolbarBtn>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Version history
// ---------------------------------------------------------------------------
function VersionHistory({
  scope,
  type,
  onRestore,
}: {
  scope: LegalContentScope;
  type: LegalContentType;
  onRestore: (content: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const { data: versions = [], isLoading } = useLegalHistory(scope, type, open);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-5 py-4 text-sm font-medium text-gray-800 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:text-white/90"
      >
        Version History
        <span className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
          <ChevronDownIcon />
        </span>
      </button>
      {open && (
        <div className="max-h-72 space-y-3 overflow-y-auto border-t border-gray-100 px-5 py-4 dark:border-gray-800">
          {isLoading && <p className="text-sm text-gray-500 dark:text-gray-400">Loading…</p>}
          {!isLoading && versions.length === 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400">No history yet.</p>
          )}
          {versions.map((v) => (
            <VersionItem key={v.savedAt} version={v} onRestore={() => onRestore(v.content)} />
          ))}
        </div>
      )}
    </div>
  );
}

function VersionItem({ version, onRestore }: { version: ContentVersion; onRestore: () => void }) {
  const date = new Date(version.savedAt).toLocaleString("id-ID", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
  return (
    <div className="flex items-start justify-between gap-3 rounded-lg border border-gray-100 p-3 dark:border-gray-800">
      <div className="min-w-0">
        <p className="truncate text-xs text-gray-500 dark:text-gray-400">{date}</p>
        <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
          version.status === "published"
            ? "bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-400"
            : "bg-warning-50 text-warning-700 dark:bg-warning-500/10 dark:text-warning-400"
        }`}>
          {version.status === "published" ? "Published" : "Draft"}
        </span>
      </div>
      <button
        type="button"
        aria-label="Restore this version"
        onClick={onRestore}
        className="shrink-0 rounded-lg border border-gray-200 px-2.5 py-1 text-xs text-gray-600 hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5"
      >
        Restore
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Doc editor — one (scope, type) pair
// ---------------------------------------------------------------------------
function DocEditor({ scope, type }: { scope: LegalContentScope; type: LegalContentType }) {
  const { showToast } = useToast();
  const { data, isLoading, isError, saveMut } = useLegalDoc(scope, type);
  const [dirty, setDirty] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit, Underline, Link.configure({ openOnClick: false })],
    content: "",
    editorProps: {
      attributes: { class: "legal-editor min-h-[400px] px-5 py-4 focus:outline-none" },
    },
    onUpdate: () => setDirty(true),
  });

  // Populate editor once data loads — don't overwrite unsaved changes
  useEffect(() => {
    if (editor && data?.content && !dirty) {
      editor.commands.setContent(data.content, false);
    }
  }, [editor, data, dirty]);

  // Reset dirty flag when scope/type changes
  useEffect(() => {
    setDirty(false);
  }, [scope, type]);

  const handleSave = (status: "draft" | "published") => {
    const content = editor?.getHTML() ?? "";
    saveMut.mutate(
      { content, status },
      {
        onSuccess: () => {
          setDirty(false);
          showToast({
            variant: "success",
            title: status === "published" ? "Published" : "Saved as draft",
          });
        },
        onError: () => showToast({ variant: "error", title: "Save failed" }),
      },
    );
  };

  return (
    <div className="space-y-5">
      {/* Status row */}
      <div className="flex flex-wrap items-center gap-3">
        {data && (
          <>
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              data.status === "draft"
                ? "bg-warning-50 text-warning-700 dark:bg-warning-500/10 dark:text-warning-400"
                : "bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-400"
            }`}>
              {data.status === "draft" ? "Draft" : "Published"}
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-500">
              Last updated{" "}
              {new Date(data.updatedAt).toLocaleString("id-ID", {
                day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
              })}
            </span>
          </>
        )}
        {isError && (
          <span className="text-xs text-error-500 dark:text-error-400">
            Failed to load — document may not exist yet.
          </span>
        )}
        {dirty && (
          <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-medium text-orange-600 dark:bg-orange-500/10 dark:text-orange-400">
            Unsaved changes
          </span>
        )}
      </div>

      {/* Editor */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center text-sm text-gray-400 dark:text-gray-500">Loading…</div>
        ) : (
          <>
            <Toolbar editor={editor} />
            <EditorContent editor={editor} />
          </>
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          disabled={saveMut.isPending || !dirty}
          onClick={() => handleSave("draft")}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5"
        >
          {saveMut.isPending && saveMut.variables?.status === "draft" ? "Saving…" : "Save as Draft"}
        </button>
        <button
          type="button"
          disabled={saveMut.isPending || !dirty}
          onClick={() => handleSave("published")}
          className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
        >
          {saveMut.isPending && saveMut.variables?.status === "published" ? "Publishing…" : "Publish"}
        </button>
      </div>

      <VersionHistory scope={scope} type={type} onRestore={(content) => {
        editor?.commands.setContent(content, false);
        setDirty(true);
        showToast({ variant: "info", title: "Version restored — save to apply" });
      }} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Root — scope picker + type tabs
// ---------------------------------------------------------------------------
export default function LegalEditor() {
  const [activeScope, setActiveScope] = useState<LegalContentScope>("app");
  const [activeType, setActiveType] = useState<LegalContentType>("tnc");

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90">Legal Documents</h2>
        <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
          Edit and publish legal content per context and document type
        </p>
      </div>

      {/* Scope selector */}
      <div className="flex flex-wrap gap-2">
        {SCOPES.map(({ scope, label }) => (
          <button
            key={scope}
            type="button"
            onClick={() => setActiveScope(scope)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus:outline-none focus:ring-4 focus:ring-brand-500/10 ${
              activeScope === scope
                ? "bg-brand-500 text-white"
                : "border border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Type tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-800">
        {TYPES.map(({ type, label }) => (
          <button
            key={type}
            type="button"
            onClick={() => setActiveType(type)}
            className={`-mb-px border-b-2 px-5 py-3 text-sm font-medium transition-colors focus:outline-none ${
              activeType === type
                ? "border-brand-500 text-brand-600 dark:text-brand-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <DocEditor key={`${activeScope}-${activeType}`} scope={activeScope} type={activeType} />
    </div>
  );
}
