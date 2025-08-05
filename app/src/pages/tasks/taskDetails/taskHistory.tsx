import { getAlphabetColor } from "@/pages/userManagement/utils";
import { getDateTimeInStandardFormat } from "@/utilities/time";
import { Avatar, Flex, Typography } from "antd";
import CommentRenderer from "@/components/common/CommentRenderer";

const TaskHistory = ({ comment, taskId }: any) => {
  return (
    <Flex
      gap={10}
      style={{ marginTop: "5px", overflowY: "auto" }}
      key={comment.tasksHistoryId}
      vertical
    >
      <Flex gap={10} style={{ marginTop: "5px" }} align="center">
        <Avatar
          size={40}
          style={{
            backgroundColor: getAlphabetColor(comment.createdByName[0]),
          }}
        >
          {comment.createdByName[0]}
        </Avatar>
        <Flex vertical style={{ flex: 1 }}>
          <Typography.Text style={{ fontWeight: "600" }}>
            {comment.createdByName}
          </Typography.Text>
          <Typography.Text style={{ color: "grey", fontSize: "12px" }}>
            commented on {getDateTimeInStandardFormat(comment.createdDate)}
          </Typography.Text>
        </Flex>
      </Flex>
      <div style={{ paddingLeft: "50px", marginTop: "8px" }}>
        <CommentRenderer commentHtml={comment.comment} className="mt-3" taskId={taskId}/>
      </div>
    </Flex>
  );
};

export default TaskHistory;