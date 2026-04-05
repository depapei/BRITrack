"use client";

import { ProgressProvider } from "@bprogress/next/app";

const LoaderProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <ProgressProvider
      height="4px"
      color="#004f9a"
      options={{ showSpinner: false }}
      shallowRouting
    >
      {children}
    </ProgressProvider>
  );
};

export default LoaderProvider;
