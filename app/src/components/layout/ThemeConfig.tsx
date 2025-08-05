import { useAppSelector } from "@/hooks/redux";
import SessionSelectors from "@/redux/session/selectors";
import { generateTheme, userPreferencesColor } from "@/theme";
import { hexToRgb } from "@/utilities/typeConversion";
import { ConfigProvider } from "antd";
import { useEffect, useState } from "react";

export const setCSSVariables = (theme: userPreferencesColor) => {
  const root = document.documentElement;

  root.style.setProperty("--primary", theme.primary as string);
  root.style.setProperty("--primary-dark", theme.primaryDark as string);
  root.style.setProperty("--primary-light", theme.primaryLight as string);

  root.style.setProperty("--primary-rgb", hexToRgb(theme.primary as string));
  root.style.setProperty(
    "--primary-dark-rgb",
    hexToRgb(theme.primaryDark as string)
  );
  root.style.setProperty(
    "--primary-light-rgb",
    hexToRgb(theme.primaryLight as string)
  );
};

const ThemeConfig = ({ children }: any) => {
  const [theme, setTheme] = useState(generateTheme());
  const isRelianceAccount = useAppSelector(
    SessionSelectors.SelectIsRelianceAccount
  );

  useEffect(() => {
    if (isRelianceAccount) {
      const colors = {
        primary: "#e1b675",
        primaryDark: "#7b5d32",
        primaryLight: "#f3debf",
      };

      setTheme(generateTheme(colors));
      setCSSVariables(colors);
    } else {
      const colors = {
        primary: "#00c71e",
        primaryDark: "#005655",
        primaryLight: "#00c71e1a",
      };

      setTheme(generateTheme(colors));
      setCSSVariables(colors);
    }
  }, [isRelianceAccount]);

  return <ConfigProvider theme={theme}>{children}</ConfigProvider>;
};

export default ThemeConfig;
