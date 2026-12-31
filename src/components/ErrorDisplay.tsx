// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createEffect, onCleanup, onMount, Show } from "solid-js";
import { useBoardContext } from "../context/board";
import "./ErrorDisplay.css";

export interface HyperlynxParseError {
  line: number;
  placement: string;
  inner: string;
  offset: number;
}

export default function ErrorDisplay() {
  const { error, setError } = useBoardContext();
  let dialog: HTMLDialogElement | undefined;

  const handleClose = () => {
    if (!error()) return;

    setError(null);
    // move focus to start of the GUI
    document.querySelector<HTMLButtonElement>("button")?.focus();
  };

  onMount(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    onCleanup(() => {
      window.removeEventListener("keydown", handleKeyDown);
    });
  });

  // modal makes everything outside of the dialog not focusable
  createEffect(() => {
    if (error() && !dialog?.open) dialog?.showModal();
  });

  return (
    <Show when={error()}>
      <dialog
        ref={dialog}
        class="parse-error"
        role="alertdialog"
        aria-label="File loading error"
        aria-describedby="parse-error-data"
        onClose={handleClose}
      >
        <button
          type="button"
          class="close-error"
          aria-label="Close error"
          onClick={handleClose}
        >
          x
        </button>
        <div class="parse-error-details">
          <div class="error-data" id="parse-error-data">
            <span>
              Line: <strong>{error()!.line}</strong>
            </span>
            <span>
              Offset: <strong>{error()!.offset}</strong>
            </span>
            <strong>Location</strong>
            <pre>{error()!.placement}</pre>

            <strong>Parser context</strong>
            <pre>{error()!.inner}</pre>
          </div>
        </div>
      </dialog>
    </Show>
  );
}
