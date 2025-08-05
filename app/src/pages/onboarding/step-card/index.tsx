import Button from "@/components/common/button";
import "./style.scss";
import { MdDone } from "react-icons/md";
interface StepCardProps {
  children: React.ReactNode;
  btnLabel?: string;
  stepNumber: number;
  label: string;
  isOpen?: boolean;
  isCompleted?: boolean;
  isSaveDisable?: boolean;
  saveLoading?: boolean;
  details?: string | React.ReactNode;
  onSaveClick?: () => void;
  onChangeClick?: () => void;
  isSaveHide?: boolean;
}
const StepCard: React.FC<StepCardProps> = ({
  children,
  btnLabel,
  stepNumber,
  label,
  isOpen = false,
  isCompleted = false,
  details,
  onSaveClick = () => {},
  onChangeClick = () => {},
  saveLoading = false,
  isSaveDisable = false,
  isSaveHide = false,
}) => {
  return (
    <div className={`step-container ${isOpen ? "open" : ""}`}>
      <div className="step-header-container">
        <div className="step-header">
          <div className="inside-header">
            <div className="step-number">{stepNumber}</div>
            <p>{label}</p>
            {isCompleted && details && <MdDone fontSize={22} />}
          </div>
          {isCompleted && details && (
            <div>
              <Button
                onClick={onChangeClick}
                label="Update"
                type="default"
                className="change-btn"
              />
            </div>
          )}
        </div>
        {isCompleted && details && <div className="details">{details}</div>}
      </div>
      <div className="step-content">
        {children}
        {!isSaveHide && (
          <div className="btn-container">
            <Button
              onClick={onSaveClick}
              label={btnLabel}
              loading={saveLoading}
              disabled={isSaveDisable}
            />
          </div>
        )}
      </div>
    </div>
  );
};
export default StepCard;
