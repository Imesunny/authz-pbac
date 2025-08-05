import { getTranslation } from "@/translation/i18n";
import { TableProps, Tag } from "antd";
import { channelToColor, periodicityUnitValueToLabel } from "../utils";
import EditableAlertConfigField from "../alertConfigDetails/editableAlertConfigField";
import ViewAlertLogs from "../alerts/viewAlertLogsButton";

const columns: TableProps["columns"] = [
  {
    title: getTranslation("global.name"),
    dataIndex: "name",
    key: "1",
  },
  {
    title: getTranslation("alertConfig.repeatsIn"),
    dataIndex: "periodicity",
    key: "2",
    render(_, record) {
      return `${record.periodicity} ${
        periodicityUnitValueToLabel[record.periodicityUnit]
      }`;
    },
  },
  {
    title: getTranslation("alertConfig.isActive"),
    dataIndex: "isActive",
    key: "4",
    render(_, record) {
      return  <EditableAlertConfigField
      fieldName="isActive"
      value={record?.isActive}
      placeholder={getTranslation("global.name")}
      udf={{
        inputDataTestId: "description-input",
        alertConfigId: record?.alertConfigId,
      }}
    />
    },
  },
  {
    title: getTranslation("alertConfig.channels"),
    dataIndex: "channels",
    key: "3",
    render(_, record) {
      return (
        <>
          {record.channels.map((channel: string, index: number) => {
            const color = channelToColor[channel];
            return (
              <Tag color={color} key={index}>
                {channel}
              </Tag>
            );
          })}
        </>
      );
    },
  },
  {
    title: getTranslation("global.action"),
    key: "3",
    render(_, record) {
      return (<ViewAlertLogs alertConfigId={record.alertConfigId as string}/>  );
    },
  },
];

export default columns;
