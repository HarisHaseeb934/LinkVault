import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AppLayout from "./layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Settings from "./pages/Settings";
import Signup from "./pages/Signup";
import SignIn from "./pages/SignIn";
import AuthWrapper from "./customHooks/AuthWrapper";
import GuestWrapper from "./customHooks/GuestWrapper";

const router = createBrowserRouter([
  {
    element: <AuthWrapper />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: "/dashboard",
            element: <Dashboard />,
          },
          {
            path: "/settings",
            element: <Settings />,
          },
        ],
      },
    ],
  },
  {
    element: <GuestWrapper />,
    children: [
      {
        path: "/sign_up",
        element: <Signup />,
      },
      {
        path: "/sign_in",
        element: <SignIn />,
      },
    ],
  },
]);

const App = () => {
  const queryClient = new QueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
};

export default App;
