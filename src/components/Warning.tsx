// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import warning from "../assets/warning.svg";
import "./Warning.css";

export default function Warning({
  message,
  handleClose,
}: {
  message: string;
  handleClose: () => void;
}) {
  return (
    <div class="warning">
      <img src={warning} alt="warning" height={16} width={16} />
      <p>{message}</p>
      <button
        type="button"
        class="close-warning"
        aria-label="Dismiss warning"
        onClick={handleClose}
      >
        x
      </button>
    </div>
  );
}
