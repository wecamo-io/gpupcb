// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createContext, createSignal, ParentProps, useContext } from "solid-js";

export enum Method {
  FDTD = "FDTD",
  FDFD = "FDFD",
}

export const makeSimulationContext = () => {
  const [selectedMethod, setSelectedMethod] = createSignal<Method | null>(null);

  const handleSetSelectedMethod = (method: Method) => {
    const value = selectedMethod() === method ? null : method;

    setSelectedMethod(value);
  };

  return {
    selectedMethod,
    handleSetSelectedMethod,
  };
};

type SimulationContextType = ReturnType<typeof makeSimulationContext>;

export const SimulationContext = createContext<SimulationContextType>();

export function SimulationContextProvider(props: ParentProps) {
  const context = makeSimulationContext();

  return (
    <SimulationContext.Provider value={context}>
      {props.children}
    </SimulationContext.Provider>
  );
}

export function useSimulationContext() {
  const context = useContext(SimulationContext);

  if (!context) {
    throw new Error(
      "useSimulationContext should be called inside SimulationContextProvider",
    );
  }

  return context;
}
