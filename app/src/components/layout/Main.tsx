import { useAppSelector } from "@/hooks/redux";
import SessionSelectors from "@/redux/session/selectors";
import SSEComponent from "@/utilities/SseComponent";
import { Images } from "@/utilities/imagesPath";
import { Drawer, Layout } from "antd";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Sidenav from "./Sidebar";
import { REACT_APP_VERSION } from "@/config/config";

const { Sider } = Layout;

function Main() {
  const [visible, setVisible] = useState(false);
  const isRelianceAccount = useAppSelector(
    SessionSelectors.SelectIsRelianceAccount
  );

  const toggleSidebar = () => {
    setVisible(!visible);
  };

  return (
    <Layout>
      <SSEComponent />
      <Drawer
        title={false}
        placement="left"
        closable={false}
        onClose={() => setVisible(false)}
        visible={visible}
        key={"left"}
        width={280}
        className={`drawer-sidebar`}
      >
        <Sider trigger={null} width={280} theme="light">
          <Sidenav />
        </Sider>
      </Drawer>
      <Sider width={275} className="responsiveSider">
        <Sidenav />
      </Sider>
      <Layout
        style={{
          position: "relative",
        }}
      >
        <Header toggleSidebar={toggleSidebar} />
        <div
          className="content-ant"
          style={{
            height: isRelianceAccount
              ? "calc(100vh - 115px)"
              : "calc(100vh - 75px)",
          }}
        >
          <Outlet />
        </div>
        {isRelianceAccount && (
          <div
            style={{
              height: "40px",
              width: "100%",
              position: "absolute",
              bottom: 0,
              backgroundColor: "white",
              right: 0,
              display: "flex",
              justifyContent: "space-between",
              padding: "0 10px",
              alignItems: "center",
              zIndex: 99,
            }}
          >
            <img
              src={Images.HIGRONICS_LOGO}
              alt="Growloc"
              style={{
                width: "90px",
                height: "25px",
              }}
            />
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <p
                style={{
                  fontWeight: 600,
                  fontSize: "14px",
                  color: "rgba(0,0,0,0.7)",
                }}
              >
                Powered by{" "}
              </p>
              <img
                src={Images.LOGO}
                alt="Growloc"
                style={{
                  width: "80px",
                  height: "25px",
                }}
              />
              <div className="version-watermark">v{REACT_APP_VERSION}</div>
            </div>
          </div>
        )}
        {!isRelianceAccount && (
          <div className="version-watermark-outside-footer">
            v {REACT_APP_VERSION}
          </div>
        )}
      </Layout>
    </Layout>
  );
}

export default Main;
