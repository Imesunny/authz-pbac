import routePaths from "@/config/routePaths";
import { useAppSelector } from "@/hooks/redux";
import { makeRequestingSelector } from "@/redux/requesting/requestingSelector";
import SessionActions from "@/redux/session/actions";
import { getAuthTokens } from "@/utilities/localStorage";
import { Navigate } from "react-router-dom";
import PageLoading from "../common/loading/PageLoading";
import Main from "./Main";
import "./style.scss";
import "./responsive.scss";

const selectLoading = makeRequestingSelector();

const Layout = () => {
  const tokenLoading = useAppSelector((state) =>
    selectLoading(state, [SessionActions.REQUEST_REFRESH_TOKEN_SILENTLY])
  );

  const token = getAuthTokens()?.idToken;

  if (tokenLoading) {
    return <PageLoading style={{ height: "100vh" }} />;
  }

  if (!token) {
    return <Navigate to={routePaths.login} />;
  }

  return <Main />;
};

export default Layout;
