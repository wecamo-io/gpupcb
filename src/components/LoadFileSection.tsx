// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { invoke, isTauri } from "@tauri-apps/api/core";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { open } from "@tauri-apps/plugin-dialog";
import {
  createEffect,
  createSignal,
  For,
  onCleanup,
  onMount,
  Show,
} from "solid-js";
import insertFileHere from "../assets/insertFileHere.svg";
import { useBoardContext } from "../context/board";
import { Board } from "../types";
import { parseHyperlynxInWorker } from "../workers/loadHypFile";
import { BoardInfo } from "./BoardInfo/BoardInfo";
import { HyperlynxParseError } from "./ErrorDisplay";
import "./LoadFileSection.css";
import Loading from "./Loading";
import Warning from "./Warning";

export default function LoadFileSection() {
  const { board, setBoard, setError } = useBoardContext();
  const [isDragging, setIsDragging] = createSignal<boolean>(false);
  const [isLoading, setIsLoading] = createSignal<boolean>(false);
  const [fileName, setFileName] = createSignal<string | null>(null);
  const [warnings, setWarnings] = createSignal<string[]>([]);
  let dropZoneRef: HTMLLabelElement | undefined;

  const addWarning = (message: string) => {
    setWarnings((prev) => [...prev, message]);
  };

  const removeWarning = (index: number) => {
    setWarnings((prev) => prev.filter((_, i) => i !== index));
  };

  // DRAGGING FUNCTIONS UTILS

  const isValidHyperlynxFile = (file: File): boolean => {
    return file.name.toLowerCase().endsWith(".hyp");
  };

  const extensionError = () => {
    setError({
      line: 0,
      placement: "Invalid file extension. Please select a .hyp file.",
      inner: "FileExtensionError",
      offset: 0,
    });
    setIsLoading(false);
  };

  const getFileName = (path: string): string =>
    path.split(/[\\/]/).pop() ?? path;

  const clear = () => {
    setIsDragging(false);
    setBoard(null);
    setFileName(null);
    setWarnings([]);
    setError(null);
    setIsLoading(true);
  };

  const handleDragging = (e: DragEvent, value: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(value);
  };

  // Desktop only
  // File dragging in Tauri uses WebView
  onMount(async () => {
    if (!isTauri()) return;

    const isOverDropZone = (position: { x: number; y: number }): boolean => {
      if (!dropZoneRef) return false;

      const rect = dropZoneRef.getBoundingClientRect();
      const x = position.x / window.devicePixelRatio;
      const y = position.y / window.devicePixelRatio;

      return (
        x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
      );
    };

    const unlisten = await getCurrentWebview().onDragDropEvent(
      async (event) => {
        const { payload } = event;

        if (payload.type === "enter" || payload.type === "over") {
          setIsDragging(isOverDropZone(payload.position));
        } else if (payload.type === "leave") {
          setIsDragging(false);
        } else if (payload.type === "drop") {
          if (!isOverDropZone(payload.position)) return;

          clear();

          const path = payload.paths[0];
          if (!path) {
            setIsLoading(false);
            return;
          }

          if (!path.toLowerCase().endsWith(".hyp")) {
            extensionError();
            return;
          }

          try {
            const result = await invoke<Board>("load_hyperlynx_file", { path });
            setBoard(result);
            setFileName(getFileName(path));
          } catch (error) {
            setBoard(null);
            setError(error as HyperlynxParseError);
          } finally {
            setIsLoading(false);
          }
        }
      },
    );

    onCleanup(unlisten);
  });

  // DRAGGING FUNCTIONS

  const dropHyperlynxFile = async (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    clear();

    const file = e.dataTransfer?.files[0];

    if (!file) return;

    // Validate file extension
    if (!isValidHyperlynxFile(file)) {
      extensionError();
      return;
    }

    try {
      const content = await file.text();
      const result = await parseHyperlynxInWorker(file.name, content);

      setBoard(result);
      setFileName(file.name);
    } catch (error) {
      setBoard(null);
      setError(error as HyperlynxParseError);
    } finally {
      setIsLoading(false);
    }
  };

  const selectHyperlynxFile = async (e: MouseEvent) => {
    e.preventDefault();

    clear();

    try {
      // desktop file selection
      if (isTauri()) {
        const path = await open({
          multiple: false,
          directory: false,
          filters: [
            {
              name: "HyperLynx files",
              extensions: ["hyp", "HYP"],
            },
          ],
        });

        if (!path) return;

        const result = await invoke<Board>("load_hyperlynx_file", {
          path,
        });

        setBoard(result);
        setFileName(getFileName(path));
        // browser file selection via WASM
      } else {
        const input = document.createElement("input");

        input.type = "file";
        input.accept = ".hyp";

        input.onchange = async () => {
          const file = input.files?.[0];
          if (!file) return;

          try {
            // Validate extension
            if (!isValidHyperlynxFile(file)) {
              setBoard(null);
              extensionError();
              return;
            }

            const content = await file.text();
            const result = await parseHyperlynxInWorker(file.name, content);

            setBoard(result);
            setFileName(file.name);
          } catch (error) {
            setBoard(null);
            setError(error as HyperlynxParseError);
          }
        };

        input.click();
      }
    } catch (error) {
      setBoard(null);
      setError(error as HyperlynxParseError);
    } finally {
      setIsLoading(false);
    }
  };

  createEffect(() => {
    if (!board()) return;

    let value = board()!.stackup.some((layer) =>
      layer.material.valueOf().hasOwnProperty("UnknownMaterial"),
    );

    if (value) addWarning("Unknow Material in one of the layers.");
  });

  return (
    <section id="file-loading">
      <Show when={isLoading()}>
        <Loading />
      </Show>

      <label
        ref={dropZoneRef}
        class={isDragging() ? "is-being-dragged-over" : ""}
        for="hyperlynx-file"
        onDragOver={(e) => handleDragging(e, true)}
        onDragLeave={(e) => handleDragging(e, false)}
        onClick={selectHyperlynxFile}
        onDrop={dropHyperlynxFile}
      >
        <img
          src={insertFileHere}
          alt="Insert File Here"
          width={48}
          height={48}
          onDragOver={(e) => handleDragging(e, true)}
        />
        <p onDragOver={(e) => handleDragging(e, true)}>
          {fileName() ?? "Click or drag the file here"}
        </p>
      </label>
      <input type="file" name="hyperlynx-file" id="hyperlynx-file" />

      <For each={warnings()}>
        {(message, index) => (
          <Warning
            message={message}
            handleClose={() => removeWarning(index())}
          />
        )}
      </For>

      <Show when={board()}>
        <BoardInfo board={board} />
      </Show>
    </section>
  );
}
