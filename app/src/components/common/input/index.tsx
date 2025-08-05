import { Input as AntdInput, Form, InputProps } from "antd";
import "./style.scss";
import { Rule } from "antd/es/form";
import { FormItemLayout } from "antd/es/form/Form";

interface AntdInputProps extends InputProps {
  rules?: Rule[];
  name?: string;
  label?: string;
  placeholder?: string;
  className?: string;
  testId?: string;
  iconRender?: any;
  isPasswordInput?: any;
  layout?: FormItemLayout;
  formStyle?: React.CSSProperties;
  inputStyle?: React.CSSProperties;
}

const Input = ({
  rules,
  name,
  label,
  placeholder,
  className,
  disabled,
  value,
  onChange,
  onFocus,
  onBlur,
  iconRender,
  isPasswordInput,
  maxLength,
  type,
  testId,
  layout,
  suffix,
  formStyle,
  inputStyle,
}: AntdInputProps) => {
  const RenderInput = isPasswordInput ? AntdInput.Password : AntdInput;

  return (
    <Form.Item
      name={name}
      label={label}
      className={className}
      rules={rules}
      style={{ marginBottom: "25px", ...formStyle }}
      layout={layout ? layout : "vertical"}
    >
      <RenderInput
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        maxLength={maxLength}
        onFocus={onFocus}
        onBlur={onBlur}
        iconRender={iconRender}
        type={type}
        className="common-input"
        style={{ ...inputStyle }}
        data-testid={testId}
        suffix={suffix}
      />
    </Form.Item>
  );
};

export default Input;
