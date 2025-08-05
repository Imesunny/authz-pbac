import AlertError from "@/components/common/error/AlertError";
import { errorModel } from "@/types/error";
import { Switch } from "antd";

interface ToggleComponentProps {
  checkedChildren: string;
  unCheckedChildren: string;
  value: boolean;
  updateToggel: (k: boolean) => void;
  loading: boolean;
  error: errorModel;
}

function ToggleComponent({
  checkedChildren,
  unCheckedChildren,
  value,
  updateToggel,
  loading,
  error,
}: ToggleComponentProps) {
  return (
    <div>
      <Switch
        checkedChildren={checkedChildren}
        unCheckedChildren={unCheckedChildren}
        checked={value}
        onChange={(value) => updateToggel(value)}
        loading={loading}
      />
      <div style={{ marginTop: "10px", width: "100%" }}>
        <AlertError error={error} />
      </div>
    </div>
  );
}

export default ToggleComponent;
