import { Outlet } from "react-router-dom";
import Sidebar from "../components/ui/Sidebar";
import Navbar from "../components/ui/Navbar";

const PrivateLayout = () => {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        {/* Navbar en la parte superior */}
        <Navbar />
        <main
          className="flex-1 overflow-hidden bg-[#1e1e1e]"
          style={{ height: "calc(100vh - 64px)" }} // Ajuste exacto para no desbordar
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default PrivateLayout;
