import { RouterProvider } from "react-router-dom";
import { Provider } from "react-redux";
import { jobApplicationRouter } from "./Routers/Router";
import { store } from "./app/store";
import { Toaster } from "react-hot-toast";

const App = () => {
  return (
    <Provider store={store}>
      <Toaster
        position="top-center"
        reverseOrder={false}
        toastOptions={{
          success: { style: { background: "blue", color: "white" } },
        }}
      />
      <RouterProvider router={jobApplicationRouter} />
    </Provider>
  );
};

export default App;
