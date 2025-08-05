import RouterSidebar from "./routerSidebar";

const RouterHeader = () => {
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      <div className="router-image-header">
        <RouterSidebar />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <h1>Internet box (Router)</h1>
        <p style={{ color: "gray" }}>
          The Internet Box (Router) connects all your devices to the internet.
          It helps send farm information to your phone or computer. Think of it
          like a bridge that makes everything work online
        </p>
      </div>
    </div>
  );
};

export default RouterHeader;
