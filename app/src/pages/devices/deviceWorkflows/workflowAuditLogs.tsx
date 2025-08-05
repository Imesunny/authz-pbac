import Table from "@/components/ui/table";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { User } from "@/pages/userManagement/types";
import AuditLogsActions from "@/redux/auditLogs/actions";
import AuditLogsSelectors from "@/redux/auditLogs/selectors";
import { makeRequestingSelector } from "@/redux/requesting/requestingSelector";
import UserActions from "@/redux/user/actions";
import UserSelectors from "@/redux/user/selectors";
import { getDateTimeInStandardFormat } from "@/utilities/time";
import { TableProps } from "antd";
import { useEffect, useState } from "react";
import { dyanmicWorkflowName, StepType } from "./type";

const selectLoading = makeRequestingSelector();

const WorkflowAuditLogs = ({
  workflowId,
  defaultId,
}: {
  workflowId: string;
  defaultId: string;
}) => {
  const dispatch = useAppDispatch();

  const users = useAppSelector(UserSelectors.selectUsers);

  const [logList, setLogList] = useState([]);

  const getUserName = (userId: string) => {
    const user = users.find((user: User) => user.userId === userId);
    return user ? `${user.firstName} ${user.lastName}` : "";
  };

  const logs = useAppSelector(AuditLogsSelectors.SelectAuditLogs);

  const loading = useAppSelector((state) =>
    selectLoading(state, [
      AuditLogsActions.REQUEST_AUDIT_LOGS,
      UserActions.FETCH_USERS,
    ])
  );

  const columns: TableProps["columns"] = [
    {
      title: "Action",
      dataIndex: "action",
    },
    {
      title: "Performed By",
      dataIndex: "name",
      render: (_, record) => {
        return record?.performedBy ? getUserName(record.performedBy) : "-";
      },
    },
    {
      title: "Performed At",
      dataIndex: "performedAt",
      render: (_, record) => {
        return getDateTimeInStandardFormat(record?.performedAt);
      },
    },
    {
      title: "Message",
      dataIndex: "message",
      render: (_, record) => {
        return record?.metadata?.message ? record?.metadata?.message : "-";
      },
    },
  ];

  useEffect(() => {
    if (workflowId) {
      dispatch(AuditLogsActions.requestAuditLogs(workflowId));
    }
  }, [workflowId]);

  useEffect(() => {
    if (workflowId === dyanmicWorkflowName[StepType.CONTROL_EXECUTION]) {
      const dynamicLogs = logs?.filter(
        (log: any) => log.metadata?.step?.metadata?.controlId === defaultId
      );

      setLogList(dynamicLogs);
    } else {
      setLogList(logs);
    }
  }, [logs]);

  return (
    <div>
      <Table
        columns={columns}
        dataSource={logList}
        className="ant-border-space"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />
    </div>
  );
};

export default WorkflowAuditLogs;
