// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import {
  createContext,
  createEffect,
  createSignal,
  on,
  ParentProps,
  useContext,
} from "solid-js";
import { HyperlynxParseError } from "../components/ErrorDisplay";
import { Board, Pin } from "../types";

type Entrypoints = Record<Method, Entrypoint[]>;

export enum Method {
  FDTD = "FDTD",
  FDFD = "FDFD",
}

export interface Entrypoint {
  net: string;
  pin: Pin;
}

const noEntrypoints = (): Entrypoints => ({
  [Method.FDTD]: [],
  [Method.FDFD]: [],
});

export const makeBoardContext = () => {
  const [board, setBoard] = createSignal<Board | null>(null);
  const [error, setError] = createSignal<HyperlynxParseError | null>(null);
  const [entrypoints, setEntrypoints] =
    createSignal<Entrypoints>(noEntrypoints());

  // object returned from Rust backend is not same object here anymore
  // so it requires this weird looking check
  const isSamePin = (a: Pin, b: Pin) =>
    a.componentReference === b.componentReference &&
    a.padstackId === b.padstackId &&
    a.x === b.x &&
    a.y === b.y;

  const isEntrypoint = (method: Method, pin: Pin) =>
    entrypoints()[method].some((entrypoint) => isSamePin(entrypoint.pin, pin));

  const addSimulationEntrypoint = (method: Method, entrypoint: Entrypoint) => {
    if (isEntrypoint(method, entrypoint.pin)) return;

    setEntrypoints((prev) => ({
      ...prev,
      [method]: [...prev[method], entrypoint],
    }));
  };

  const removeSimulationEntrypoint = (
    method: Method,
    entrypoint: Entrypoint,
  ) => {
    setEntrypoints((prev) => ({
      ...prev,
      [method]: prev[method].filter((e) => !isSamePin(e.pin, entrypoint.pin)),
    }));
  };

  createEffect(on(board, () => setEntrypoints(noEntrypoints())));

  const [fileName, setFileName] = createSignal<string | null>(null);
  const [warnings, setWarnings] = createSignal<string[]>([]);

  const clearWarnings = () => setWarnings([]);

  const removeWarning = (index: number) => {
    setWarnings((prev) => prev.filter((_, i) => i !== index));
  };

  const addWarning = (message: string) => {
    setWarnings((prev) => [...prev, message]);
  };

  createEffect(() => {
    if (!board()) return;

    let value = board()!.stackup.some((layer) =>
      layer.material.valueOf().hasOwnProperty("UnknownMaterial"),
    );

    if (value) addWarning("Unknow Material in one of the layers.");
  });

  return {
    fileName,
    setFileName,
    warnings,
    removeWarning,
    clearWarnings,
    board,
    setBoard,
    error,
    setError,
    entrypoints,
    isEntrypoint,
    addSimulationEntrypoint,
    removeSimulationEntrypoint,
  };
};

type BoardContextType = ReturnType<typeof makeBoardContext>;

export const BoardContext = createContext<BoardContextType>();

export function BoardContextProvider(props: ParentProps) {
  const context = makeBoardContext();

  return (
    <BoardContext.Provider value={context}>
      {props.children}
    </BoardContext.Provider>
  );
}

export function useBoardContext() {
  const context = useContext(BoardContext);

  if (!context) {
    throw new Error(
      "useBoardContext should be called inside BoardContextProvider",
    );
  }

  return context;
}
