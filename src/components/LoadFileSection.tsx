// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { invoke, isTauri } from "@tauri-apps/api/core";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { open } from "@tauri-apps/plugin-dialog";
import { createSignal, For, onCleanup, onMount, Show } from "solid-js";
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
  const {
    board,
    setBoard,
    setError,
    fileName,
    setFileName,
    warnings,
    removeWarning,
    clearWarnings,
  } = useBoardContext();
  const [isDragging, setIsDragging] = createSignal<boolean>(false);
  const [isLoading, setIsLoading] = createSignal<boolean>(false);
  let dropZoneRef: HTMLLabelElement | undefined;
  let warningsRef!: HTMLDivElement;

  const dismissWarning = (index: number) => {
    removeWarning(index);

    // dismissed warning takes the focus with itself
    // redirect this focus onto another warning message
    // if there are no any warnings left then redirect onto drop zone
    const closeButtons =
      warningsRef.querySelectorAll<HTMLButtonElement>(".close-warning");
    const next = closeButtons[Math.min(index, closeButtons.length - 1)];

    (next ?? dropZoneRef)?.focus();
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
    clearWarnings();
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

          const path = payload.paths[0];

          if (!path) {
            setIsDragging(false);

            return;
          }

          clear();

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

    const file = e.dataTransfer?.files[0];

    // keep current board when dropped item is not a file
    if (!file) {
      setIsDragging(false);
      return;
    }

    clear();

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

  const selectHyperlynxFile = async (e: Event) => {
    e.preventDefault();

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

        // keep current board when file selection is cancelled
        if (!path) return;

        clear();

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

          clear();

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
          } finally {
            setIsLoading(false);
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

  return (
    <section class="file-loading" aria-label="Load file">
      <h3 class="visually-hidden">Load file</h3>
      <Show when={isLoading()}>
        <Loading />
      </Show>

      <label
        ref={dropZoneRef}
        class={`drop-zone ${isDragging() ? "is-being-dragged-over" : ""}`}
        onDragOver={(e) => handleDragging(e, true)}
        onDragLeave={(e) => handleDragging(e, false)}
        onClick={selectHyperlynxFile}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            selectHyperlynxFile(e);
          }
        }}
        onDrop={dropHyperlynxFile}
        role="button"
        tabIndex={0}
      >
        <img
          src={insertFileHere}
          alt="" // screen readers read the text inside p tag here
          width={48}
          height={48}
          onDragOver={(e) => handleDragging(e, true)}
        />
        <p onDragOver={(e) => handleDragging(e, true)}>
          {fileName() ?? "Click or drag the file here"}
        </p>
        <Show when={fileName()}>
          <p
            class="drop-zone-hint"
            onDragOver={(e) => handleDragging(e, true)}
          >
            Click or drag to replace the file
          </p>
        </Show>
      </label>
      <input type="file" name="hyperlynx-file" aria-label="Hyperlynx file" />

      <div role="status" class="visually-hidden">
        {fileName() ? `Loaded ${fileName()}` : ""}
      </div>

      <div ref={warningsRef} aria-live="assertive">
        <For each={warnings()}>
          {(message, index) => (
            <Warning
              message={message}
              handleClose={() => dismissWarning(index())}
            />
          )}
        </For>
      </div>

      <Show when={board()}>
        <BoardInfo board={board} />
      </Show>
    </section>
  );
}
