"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

export const Provider = (props: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {},
    },
  });
  const { children } = props;

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

export default Provider;
