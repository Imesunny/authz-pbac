// const theme = {
//   components: {
//     Input: {},
//     Modal: {},
//     Table: {},
//   },
//   token: {
//     fontFamily: "LufgaRegular, sans-seriff",
//     fontFamilyCode: "LufgaRegular, sans-serif",

//     borderRadius: 4,

//     fontSize: 15,
//     fontSizeSM: 13,
//     fontSizeLG: 17,

//     colorInfoBorder: "#e4e9f0",

//     colorPrimary: "#00c71e",
//     colorInfo: "#0887c9",
//     colorSuccess: "#46be8a",
//     colorError: "#fb434a",
//     colorHighlight: "#fb434a",
//     colorWarning: "#f39834",

//     bodyBg: "#fff",
//     headerBg: "transparent",
//     siderBg: "transparent",
//   },
// };

// export default theme;

// utils/generateTheme.ts
export type userPreferencesColor = {
  primary?: string;
  primaryDark?: string;
  primaryLight?: string;
};

export const generateTheme = (
  userPreferences: userPreferencesColor = {
    primary: "#00c71e",
    primaryDark: "#005655",
    primaryLight: "#c9f001",
  }
) => {
  const { primary, primaryDark, primaryLight } = userPreferences;

  return {
    components: {
      Input: {},
      Modal: {},
      Table: {},
    },
    token: {
      fontFamily: "LufgaRegular, sans-seriff",
      fontFamilyCode: "LufgaRegular, sans-serif",

      borderRadius: 4,
      fontSize: 15,
      fontSizeSM: 13,
      fontSizeLG: 17,

      colorPrimary: primary,
      colorPrimaryDark: primaryDark,
      colorPrimaryLight: primaryLight,
      colorInfo: "#0887c9",
      colorSuccess: "#46be8a",
      colorError: "#fb434a",
      colorHighlight: "#fb434a",
      colorWarning: "#f39834",

      bodyBg: "#fff",
      headerBg: "transparent",
      siderBg: "transparent",
    },
  };
};
