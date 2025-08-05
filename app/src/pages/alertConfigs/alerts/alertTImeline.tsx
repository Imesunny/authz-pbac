import { Timeline, Typography } from "antd";
import { AlertHistory } from "../types";
import { getDateTimeInStandardFormat } from "@/utilities/time";
import { getTranslation } from "@/translation/i18n";

interface AlertTimelineProps {
    history : AlertHistory[];
}
const AlertTimieline = ({history}: AlertTimelineProps) => {
    const items = history.map((item) => {
        return{
            children : <div>
             <Typography.Text> {getTranslation("alertConfig.alert.values")}: {item.currentValue}</Typography.Text><br/>
             <Typography.Text type="secondary">{getDateTimeInStandardFormat(item.date)}</Typography.Text>
            </div>,
        }
    });
    return(
        <Timeline
 
        items={items}
      />
    )
}

export default AlertTimieline;