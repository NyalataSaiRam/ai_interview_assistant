import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import ChatWindow from "./components/chatwindow/ChatWindow.js";
import Result from "./components/result/Result.js";
import CustomPDFViewer from "./components/pdf/CustomPDFViewer.js";
import PageNotFound from "./components/PageNotFound.js";
import { Provider } from "react-redux";
import store, { persistor } from "./store/config.js";
import { PersistGate } from "redux-persist/integration/react";
import { Toaster } from "react-hot-toast";

const routes = createBrowserRouter([
  {
    path: "/",

    children: [
      {
        index: true,
        element: <App />,
      },
      {
        path: "chat",
        element: <ChatWindow />,
      },
      {
        path: "result",
        element: <Result />,
      },
      {
        path: "upload-resume",
        element: <CustomPDFViewer />,
      },
    ],
  },
  {
    path: "*",
    element: <PageNotFound />,
  },
]);

createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <PersistGate persistor={persistor}>
      <Toaster />
      <RouterProvider router={routes} />
    </PersistGate>
  </Provider>
);
