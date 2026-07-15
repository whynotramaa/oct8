"use client";

import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from "@tiptap/extensions";
import type { JSONContent } from "@tiptap/react";

const SECTION_HINTS: Record<string, string> = {
  "functional requirements": "Users can place an order, track delivery in real time, rate the courier…",
  "non-functional requirements": "1M DAU · 2k rps peak · 90:10 read/write · p99 < 200ms · 99.9% availability…",
  entities: "User, Restaurant, Order, Courier, Payment — and how they relate…",
  "api design": "POST /orders · GET /orders/:id · WS /couriers/:id/location — style, auth, rate limits…",
};

function template(projectName: string): JSONContent {
  const section = (title: string): JSONContent[] => [
    { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: title }] },
    { type: "paragraph" },
  ];

  return {
    type: "doc",
    content: [
      { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: projectName }] },
      { type: "paragraph" },
      ...section("Functional Requirements"),
      ...section("Non-Functional Requirements"),
      ...section("Entities"),
      ...section("API Design"),
    ],
  };
}

/** Ghost text for an empty block, based on the nearest section heading above it. */
function hintFor(doc: import("@tiptap/pm/model").Node, pos: number): string {
  let hint = "Write here — everything autosaves.";
  doc.nodesBetween(0, Math.min(pos, doc.content.size), (node, nodePos) => {
    if (node.type.name === "heading" && nodePos < pos) {
      const key = node.textContent.trim().toLowerCase();
      if (SECTION_HINTS[key]) hint = SECTION_HINTS[key];
    }
    return true;
  });
  return hint;
}

const BTN = "grid h-8 min-w-8 place-items-center rounded-lg px-1.5 text-[13px] font-semibold transition";

function ToolbarButton({
  editor,
  active,
  onClick,
  label,
  children,
}: {
  editor: Editor;
  active?: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={!editor.isEditable}
      className={`${BTN} ${
        active
          ? "bg-[var(--oct8-indigo-soft)] text-[var(--oct8-indigo)]"
          : "text-[var(--oct8-muted)] hover:bg-[var(--oct8-canvas)] hover:text-[var(--oct8-ink)]"
      }`}
    >
      {children}
    </button>
  );
}

export function RequirementsEditor({
  initialDoc,
  projectName,
  onChange,
}: {
  initialDoc: unknown | null;
  projectName: string;
  onChange: (doc: JSONContent) => void;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        showOnlyCurrent: false,
        includeChildren: true,
        placeholder: ({ editor, node, pos }) => {
          if (node.type.name === "heading") {
            return node.attrs.level === 1 ? "Untitled brief" : "Section title";
          }
          return hintFor(editor.state.doc, pos);
        },
      }),
    ],
    content: (initialDoc as JSONContent) ?? template(projectName),
    immediatelyRender: false,
    editorProps: {
      attributes: { class: "tiptap focus:outline-none" },
    },
    onUpdate({ editor }) {
      onChange(editor.getJSON());
    },
  });

  if (!editor) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <div className="h-5 w-40 animate-pulse rounded bg-[var(--oct8-canvas)]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 pb-24 pt-8">
      {/* Sticky toolbar */}
      <div className="sticky top-4 z-10 mb-8 flex flex-wrap items-center gap-0.5 rounded-2xl border border-[var(--oct8-border)] bg-[var(--oct8-surface)]/95 p-1.5 backdrop-blur">
        <ToolbarButton editor={editor} label="Heading" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
          H2
        </ToolbarButton>
        <ToolbarButton editor={editor} label="Subheading" active={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
          H3
        </ToolbarButton>
        <span className="mx-1.5 h-5 w-px bg-[var(--oct8-border)]" />
        <ToolbarButton editor={editor} label="Bold" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}>
          <span className="font-bold">B</span>
        </ToolbarButton>
        <ToolbarButton editor={editor} label="Italic" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <span className="italic">I</span>
        </ToolbarButton>
        <ToolbarButton editor={editor} label="Strikethrough" active={editor.isActive("strike")} onClick={() => editor.chain().focus().toggleStrike().run()}>
          <span className="line-through">S</span>
        </ToolbarButton>
        <ToolbarButton editor={editor} label="Inline code" active={editor.isActive("code")} onClick={() => editor.chain().focus().toggleCode().run()}>
          <span className="font-mono text-xs">{"<>"}</span>
        </ToolbarButton>
        <span className="mx-1.5 h-5 w-px bg-[var(--oct8-border)]" />
        <ToolbarButton editor={editor} label="Bullet list" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          ••
        </ToolbarButton>
        <ToolbarButton editor={editor} label="Numbered list" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          1.
        </ToolbarButton>
        <ToolbarButton editor={editor} label="Quote" active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          ”
        </ToolbarButton>
        <ToolbarButton editor={editor} label="Code block" active={editor.isActive("codeBlock")} onClick={() => editor.chain().focus().toggleCodeBlock().run()}>
          <span className="font-mono text-[11px]">{"{ }"}</span>
        </ToolbarButton>
        <span className="mx-1.5 h-5 w-px bg-[var(--oct8-border)]" />
        <ToolbarButton editor={editor} label="Undo" onClick={() => editor.chain().focus().undo().run()}>
          ↺
        </ToolbarButton>
        <ToolbarButton editor={editor} label="Redo" onClick={() => editor.chain().focus().redo().run()}>
          ↻
        </ToolbarButton>
      </div>

      <EditorContent editor={editor} />
    </div>
  );
}
