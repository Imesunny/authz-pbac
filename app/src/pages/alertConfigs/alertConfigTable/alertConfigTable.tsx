import Button from "@/components/common/button";
import Card from "@/components/ui/card";
import { getTranslation } from "@/translation/i18n";
import { Flex, Tooltip } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import Table from "@/components/ui/table";
import columns from "./alertConfigTableColumns";
import AddAlertConfigButton from "./addAlertConfigButton";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import AlertConfigsSelectors from "@/redux/alertConfigs/selectors";
import { useEffect } from "react";
import FarmSelectors from "@/redux/farm/farmSelectors";
import AlertConfigActions from "@/redux/alertConfigs/action";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";

const selectError = makeSelectErrorModel();

const AlertConfigTable = () => {
  const dispatch = useAppDispatch();
  const alertConfigs = useAppSelector(AlertConfigsSelectors.SelectAlertConfigs);
  const currentFarm = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const loading = useAppSelector((state) =>
    requestingSelector(state, [AlertConfigActions.REQUEST_ALERT_CONFIGS])
  );
  const error = useAppSelector((state) =>
    selectError(state, [AlertConfigActions.REQUEST_ALERT_CONFIGS_FINISHED])
  );
  const onRefresh = () => {
    dispatch(AlertConfigActions.requestAlertConfigs());
  };

  const onRow = (record: any) => {
    return {
      onClick: (event: any) => {
        if (event.target.parentNode.type === "button") {
          return;
        }
        dispatch(AlertConfigActions.selectAlertConfig(record));
      },
    };
  };

  useEffect(() => {
    if (currentFarm && !alertConfigs) {
      dispatch(AlertConfigActions.requestAlertConfigs());
      dispatch(AlertConfigActions.fetchAlerts("0", "10"));
    }
  }, [currentFarm]);

  return (
    <Card
      style={{
        width: "100%",
        height: "fit-content",
        paddingTop: "20px",
      }}
      bordered={false}
      title={getTranslation("alertConfigs")}
      className="criclebox tablespace user-table"
      extra={
        <Flex gap={10}>
          <AddAlertConfigButton />
          <div style={{ width: "20%" }}>
            <Tooltip title={getTranslation("global.refresh")}>
              <Button
                className="refreshButton"
                onClick={onRefresh}
                loading={loading}
                icon={<ReloadOutlined />}
                label={""}
                data-testid="refresh-button"
                type="default"
              />
            </Tooltip>
          </div>
        </Flex>
      }
    >
      <div className="table-responsive" style={{ minWidth: "600px" }}>
        {error && <FullAlertError error={error} />}
        <Table
          columns={columns}
          dataSource={alertConfigs}
          className="ant-border-space"
          onRow={onRow}
          loading={loading}
          pagination={{ pageSize: 8 }}
        />
      </div>
    </Card>
  );
};

export default AlertConfigTable;
