import { Checkbox as AntdCheckbox, CheckboxProps } from "antd";

interface AntdCheckboxProps extends CheckboxProps {
  label?: string;
}

const Checkbox = (props: AntdCheckboxProps) => {
  return (
    <AntdCheckbox style={{ alignItems: "center" }} {...props}>
      {props.label}
    </AntdCheckbox>
  );
};

export default Checkbox;
