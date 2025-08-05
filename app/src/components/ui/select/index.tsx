import { Select as AntdSelect, SelectProps } from "antd";
import "./style.scss";

const Select = (props: SelectProps) => {
  return (
    <AntdSelect
      className={`common-select ${
        props?.mode === "multiple" ? "multi-mode" : ""
      }`}
      {...props}
      style={{
        height: "45px",
        ...props.style,
      }}
    />
  );
};

export default Select;
