// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import "./Loading.css";

export default function Loading() {
  return (
    <div class="loading" role="status">
      <span class="visually-hidden">Loading file</span>
      <span class="loading-dot" aria-hidden="true" />
      <span class="loading-dot" aria-hidden="true" />
      <span class="loading-dot" aria-hidden="true" />
    </div>
  );
}
