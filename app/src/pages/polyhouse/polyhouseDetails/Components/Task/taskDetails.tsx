import Table from "@/components/ui/table";
import columns from "./column";
import Card from "@/components/ui/card";
import { getTranslation } from "@/translation/i18n";
import Button from "@/components/common/button";
import Tooltip from "@/components/common/tooltip";
import { ReloadOutlined } from "@ant-design/icons";
import TaskSelectors from "@/redux/task/selectors";
import { useEffect, useState } from "react";
import TaskActions from "@/redux/task/actions";
import TaskDetailsModal from "@/pages/tasks/taskDetails/taskDetailsModal";
import { RootState } from "@/redux/store";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import requestingSelector from "@/redux/requesting/requestingSelector";

const TaskDetails = ({ areaId }: { areaId?: String }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const dispatch = useAppDispatch();
  const tasks = useAppSelector((state: RootState) =>
    TaskSelectors.selectTaskByArea(state, areaId as string)
  );
  const totalTask = useAppSelector((state: RootState) =>
    TaskSelectors.selectTasksTotalByArea(state, areaId as string)
  );
  const loading = useAppSelector((state: RootState) =>
    requestingSelector(
      state,
      [TaskActions.FETCH_TASKS_BY_AREA],
      areaId as string
    )
  );
  const onRow = (record: any) => {
    return {
      onClick: () => {
        dispatch(TaskActions.selectTask(record));
      },
    };
  };
  const onRefresh = () => {
    dispatch(
      TaskActions.fetchTasksByArea(areaId as string, {
        skip: (currentPage - 1) * 5,
        take: 5,
      })
    );
  };
  const onPageChange = (page: number) => {
    setCurrentPage(page);
    dispatch(
      TaskActions.fetchTasksByArea(areaId as string, {
        skip: (page - 1) * 5,
        take: 5,
      })
    );
  };
  useEffect(() => {
    if (areaId) {
      dispatch(
        TaskActions.fetchTasksByArea(areaId as string, {
          skip: 0,
          take: 5,
        })
      );
    }
  }, []);

  return (
    <div className="task-detail">
      <Card
        className="shadow-box"
        extra={
          <Tooltip title={getTranslation("global.refresh")}>
            <Button
              className="refreshButton"
              loading={loading}
              icon={<ReloadOutlined />}
              label={""}
              data-testid="refresh-button"
              type="default"
              onClick={onRefresh}
            />
          </Tooltip>
        }
      >
        <Table
          loading={loading}
          columns={columns}
          dataSource={tasks}
          className="ant-border-space"
          onRow={onRow}
          pagination={{
            onChange: (page: number) => {
              onPageChange(page);
            },
            total: totalTask,
            pageSize: 5,
            current: currentPage,
          }}
        />
        <TaskDetailsModal />
      </Card>
    </div>
  );
};

export default TaskDetails;
