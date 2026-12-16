"use client";

import { useState } from "react";

const DrugsList = ({ list }: { list: string[] }) => {
  console.log("list", list);
  return (
    <>
      <div style={{ marginLeft: "1rem" }}>
        <p>drug list</p>
      </div>
      <div style={{ marginLeft: "1rem" }}>
        <p>{list.length} drugs</p>
      </div>
      <div style={{ marginLeft: "1rem" }}>
        {list.map((d) => {
          return <p key={d}>{d}</p>;
        })}
      </div>
    </>
  );
};

const DrugsInput = ({ onAdd }: { onAdd: (name: string) => void }) => {
  const [error, setError] = useState("");
  const [text, setText] = useState("");

  const handleAdd = () => {
    if (text.trim().length === 0) {
      setError("cannot be empty");
    } else {
      setText("");
      onAdd(text.trim());
      setError("");
    }
  };

  return (
    <>
      <input
        style={{ border: "solid blue 3px" }}
        onChange={(e) => setText(e.target.value)}
        value={text}
      />
      {error === "" ? "" : <p className="text-sm text-red-600">{error}</p>}
      <button style={{ border: "solid red 2px" }} onClick={handleAdd}>
        Add
      </button>
    </>
  );
};

export default function Page() {
  const [list, setList] = useState<string[]>([]);

  const handleAddDrug = (a: string) => {
    const newList = [...list];
    newList.push(a);
    setList(newList);
  };

  return (
    <>
      <div>
        <DrugsInput onAdd={handleAddDrug} />
      </div>
      <DrugsList list={list} />
    </>
  );
}
