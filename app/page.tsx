// app/page.tsx (Fixed TypeScript Version)
"use client";
import React, { useState } from "react";
import { Plus, Trash2, Copy, GripVertical } from "lucide-react";

// Block Types
interface Block {
  id: string;
  type: "container" | "grid" | "text";
  data: any;
  children?: Block[];
}

export default function Page() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [dragId, setDragId] = useState<string | null>(null);

  // Add New Block
  const addBlock = (type: Block["type"]) => {
    const newBlock: Block = {
      id: Date.now().toString(),
      type,
      data:
        type === "text"
          ? { text: "New text" }
          : type === "container"
          ? { padding: 20, margin: 20, bg: "#f5f5f5" }
          : { columns: 2 },
      children: type === "grid" ? [] : undefined,
    };
    setBlocks([...blocks, newBlock]);
  };

  // Update Block
  const updateBlock = (id: string, newData: any) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, data: { ...b.data, ...newData } } : b))
    );
  };

  // Delete Block
  const deleteBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  // Duplicate Block
  const duplicateBlock = (id: string) => {
    const block = blocks.find((b) => b.id === id);
    if (!block) return;
    const newBlock = {
      ...block,
      id: Date.now().toString(),
    };
    setBlocks([...blocks, newBlock]);
  };

  // Drag Block
  const onDragStart = (id: string) => setDragId(id);
  const onDrop = (id: string) => {
    if (!dragId || dragId === id) return;

    const dragged = blocks.find((b) => b.id === dragId)!;
    const dropped = blocks.find((b) => b.id === id)!;

    const newList = [...blocks];
    const dragIndex = newList.indexOf(dragged);
    const dropIndex = newList.indexOf(dropped);

    newList.splice(dragIndex, 1);
    newList.splice(dropIndex, 0, dragged);

    setBlocks(newList);
    setDragId(null);
  };

  // Render Block
  const renderBlock = (block: Block) => {
    switch (block.type) {
      case "text":
        return (
          <div className="p-3 border rounded bg-white">
            <textarea
              className="w-full p-2 border rounded"
              value={block.data.text}
              onChange={(e) => updateBlock(block.id, { text: e.target.value })}
            />
          </div>
        );

      case "container":
        return (
          <div
            className="border rounded p-5"
            style={{
              margin: block.data.margin,
              padding: block.data.padding,
              background: block.data.bg,
            }}
          >
            <p>Container Block</p>
          </div>
        );

      case "grid":
        return (
          <div
            className="grid gap-4"
            style={{ gridTemplateColumns: `repeat(${block.data.columns}, 1fr)` }}
          >
            {block.children?.map((child) => (
              <div key={child.id} className="p-3 border rounded bg-gray-100">
                {renderBlock(child)}
              </div>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-10 grid grid-cols-4 gap-6">
      {/* Sidebar */}
      <div className="col-span-1 p-5 border rounded h-fit bg-gray-50">
        <h2 className="font-bold mb-4">Add Block</h2>
        <button onClick={() => addBlock("text")} className="w-full p-2 bg-blue-500 text-white rounded mb-2">
          + Text
        </button>
        <button onClick={() => addBlock("container")} className="w-full p-2 bg-green-500 text-white rounded mb-2">
          + Container
        </button>
        <button onClick={() => addBlock("grid")} className="w-full p-2 bg-purple-500 text-white rounded mb-2">
          + Grid
        </button>
      </div>

      {/* Editor Area */}
      <div className="col-span-3 p-5 border rounded bg-white min-h-[80vh]">
        {blocks.map((block) => (
          <div
            key={block.id}
            draggable
            onDragStart={() => onDragStart(block.id)}
            onDrop={() => onDrop(block.id)}
            onDragOver={(e) => e.preventDefault()}
            className="relative border mb-4 p-4 rounded group"
          >
            <div className="absolute right-2 top-2 flex gap-2 opacity-0 group-hover:opacity-100 transition">
              <button onClick={() => duplicateBlock(block.id)}><Copy size={18} /></button>
              <button onClick={() => deleteBlock(block.id)}><Trash2 size={18} /></button>
              <GripVertical size={18} />
            </div>

            {renderBlock(block)}
          </div>
        ))}
      </div>
    </div>
  );
}