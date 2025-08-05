import { Tooltip } from "antd";
import { useState } from "react";
import { IoEye, IoEyeOffSharp } from "react-icons/io5";

function PasswordHideComponent({
  password,
  isShow,
  message,
}: {
  password: string;
  isShow: boolean;
  message: string;
}) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(isShow);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        width: "100%",
        gap: "50%",
        cursor: "pointer",
      }}
    >
      <div>
        {isPasswordVisible
          ? password
          : password.split("").map((_, index) => {
              return <span key={index}>*</span>;
            })}
      </div>

      {isPasswordVisible ? (
        <div onClick={() => setIsPasswordVisible(!isPasswordVisible)}>
          <IoEye />
        </div>
      ) : (
        <Tooltip trigger={"hover"} placement="top" title={message}>
          <div
            onClick={() => {
              if (isShow) setIsPasswordVisible(!isPasswordVisible);
            }}
          >
            <IoEyeOffSharp />
          </div>
        </Tooltip>
      )}
    </div>
  );
}

export default PasswordHideComponent;
