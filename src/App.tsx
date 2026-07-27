import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Router from "@/router/Router";
import { Toast } from "usebeauty";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Toast.Provider>
          <Router />
          <Toast position={"bottom center"} className="global" />
        </Toast.Provider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
