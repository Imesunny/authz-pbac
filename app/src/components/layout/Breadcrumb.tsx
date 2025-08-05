import routePaths from "@/config/routePaths";
import { useAppDispatch } from "@/hooks/redux";
import BreadcrumbActions from "@/redux/breadcrumb/action";
import BreadcrumbSelectors from "@/redux/breadcrumb/breadcrumbSelector";
import { Breadcrumb as AntdBreadcrumb, Spin } from "antd";
import { useEffect, useState } from "react";
import { FaTractor } from "react-icons/fa";
import { useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { LoadingOutlined } from "@ant-design/icons";

const FarmLink = () => {
  return (
    <Link to={routePaths.farm}>
      <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
        <FaTractor />
        <span>Farms</span>
      </div>
    </Link>
  );
};

const Breadcrumb = () => {
  const dispatch = useAppDispatch();

  const breadcrumbUrl = useSelector(BreadcrumbSelectors.SelectBreadcrumbUrl);
  const { pathname } = useLocation();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    dispatch(
      BreadcrumbActions.requestBreadcrumbUrl(pathname, () => {
        setLoading(false);
      })
    );
  }, [pathname]);

  if (loading) {
    return (
      <>
        <span style={{ display: "flex", justifyContent: "center" }}>
          <Spin
            data-testid="mortalityRate-loader"
            indicator={<LoadingOutlined spin />}
            size="large"
          />
        </span>
      </>
    );
  }
  if (breadcrumbUrl) {
    const pathSnippets = breadcrumbUrl.split("/").filter((i: string) => i);

    const urlSnippets = pathname.split("/").filter((i) => i);

    const breadcrumbItems = pathSnippets.map(
      (snippet: string, index: number) => {
        const url = `/${urlSnippets.slice(0, index + 1).join("/")}`;

        const title = snippet.charAt(0).toUpperCase() + snippet.slice(1);

        return {
          title:
            routePaths.farm !== pathname ? (
              <Link to={url}>{title.replaceAll("%20", " ")}</Link>
            ) : (
              <FarmLink />
            ),
        };
      }
    );

    const items =
      routePaths.farm !== pathname
        ? [
            {
              title: <FarmLink />,
            },
            ...breadcrumbItems,
          ]
        : breadcrumbItems;
    return (
      <>
        <AntdBreadcrumb
          separator=">"
          items={items}
          style={{ marginLeft: "10px" }}
        />
      </>
    );
  }

  return <></>;
};

export default Breadcrumb;
