import Card from "@/components/ui/card";
import LifeCycleEditableField from "../LifeCycleEditableField";
import { getTranslation } from "@/translation/i18n";
import { workflowStage } from "@/pages/workflow/types";
import Dropdown from "@/components/ui/dropdown";
import { useState } from "react";
import { theme } from "antd/lib";
import { useNavigate, useParams } from "react-router-dom";
import { Popconfirm, Space } from "antd";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import PolyhouseActions from "@/redux/polyhouse/action";
import Button from "@/components/common/button";
import { DeleteOutlined } from "@ant-design/icons";
import { makeRequestingSelector } from "@/redux/requesting/requestingSelector";
import { BsThreeDots } from "react-icons/bs";
import { v4 as uuidv4 } from "uuid";
import { isConfigureForNursery } from "../util";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import { SaveLifeCyclePayload } from "@/pages/polyhouse/types";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { IoClose } from "react-icons/io5";
import FullAlertError from "@/components/common/error/FullAlertError";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import { isUuidPattern } from "@/pages/workflow/addUpdateWorkflow";

interface HeaderProps {
  fieldData: Record<string, string>;
  finalList: workflowStage[];
  onFieldDataChange: (value: string, key: string) => void;
  isLifeCycleUpdateButtonDisable: boolean;
}

const selectLoading = makeRequestingSelector();
const selectError = makeSelectErrorModel();

const Header: React.FC<HeaderProps> = ({
  fieldData,
  finalList,
  onFieldDataChange,
  isLifeCycleUpdateButtonDisable,
}) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { useToken } = theme;
  const { token } = useToken();
  const { polyhouseId, lifeCycleId } = useParams();

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );
  const isSelectedFarmIsOpen =
    selectedFarm && selectedFarm?.farmType === "OPEN";

  const contentStyle: React.CSSProperties = {
    backgroundColor: token.colorBgElevated,
    borderRadius: token.borderRadiusLG,
    boxShadow: token.boxShadowSecondary,
  };

  const loading = useAppSelector((state) =>
    selectLoading(state, [PolyhouseActions.ADD_LIFECYCLE])
  );

  const lifeCycleCreateUpdateError = useAppSelector((state) =>
    selectError(
      state,
      lifeCycleId
        ? PolyhouseActions.UPDATE_LIFECYCLE_FINISHED
        : PolyhouseActions.ADD_LIFECYCLE_FINISHED
    )
  );

  const nurseryList = useAppSelector(PolyhouseSelectors.SelectNurseryOptions);
  const zoneList = useAppSelector(PolyhouseSelectors.SelectZoneOptions);

  const deleteLifeCycle = () => {
    dispatch(
      PolyhouseActions.deleteLifeCycle({ workflowInstancesId: lifeCycleId })
    );
  };

  const handleSubmitLifeCycle = () => {
    const workflowSteps: workflowStage[] = [];

    finalList.forEach((stage, index) => {
      const previousStage: workflowStage = workflowSteps[index - 1];

      if (previousStage) {
        const stageObj: workflowStage = {
          name: stage.name,
          stepId: stage.stepId ? stage.stepId : uuidv4(),
          parentId: previousStage.stepId,
          sequence: index + 1,
          duration: stage?.duration ? stage.duration : 1,
          type: stage.type,
        };
        if (!isSelectedFarmIsOpen && isConfigureForNursery(stage?.name)) {
          stageObj.nurseries = stage.nurseryId
            ? stage.nurseryId.map((nurseryId) => {
                return {
                  nurseryId: nurseryId,
                  qty: 0,
                  name: nurseryList.find(
                    (nur: { [k: string]: string }) => nur.value === nurseryId
                  ).label,
                };
              })
            : [];
        } else {
          stageObj.zones = stage.zoneId
            ? stage.zoneId.map((zoneId) => {
                return {
                  zoneId: zoneId,
                  qty: 0,
                  name: zoneList.find(
                    (zon: { [k: string]: string }) => zon.value === zoneId
                  ).label,
                };
              })
            : [];
        }
        workflowSteps.push(stageObj);
      } else {
        const stageObj: workflowStage = {
          name: stage.name,
          stepId: stage.stepId ? stage.stepId : uuidv4(),
          parentId: null,
          sequence: index + 1,
          duration: stage?.duration ? stage.duration : 1,
          type: stage.type,
        };

        if (!isSelectedFarmIsOpen && isConfigureForNursery(stage?.name)) {
          stageObj.nurseries = stage.nurseryId
            ? stage.nurseryId.map((nurseryId) => {
                return {
                  nurseryId: nurseryId,
                  qty: 0,
                  name: nurseryList.find(
                    (nur: { [k: string]: string }) => nur.value === nurseryId
                  ).label,
                };
              })
            : [];
        } else {
          stageObj.zones = stage.zoneId
            ? stage.zoneId.map((zoneId) => {
                return {
                  zoneId: zoneId,
                  qty: 0,
                  name: zoneList.find(
                    (zon: { [k: string]: string }) => zon.value === zoneId
                  ).label,
                };
              })
            : [];
        }

        workflowSteps.push(stageObj);
      }
    });

    // if (!lifeCycleId) {
    //   workflowSteps.forEach((step) => {
    //     // Find the corresponding stage in finalList to check isDefault
    //     const correspondingStage = finalList.find(
    //       (stage) => stage.name === step.name
    //     );
    //     if (correspondingStage && correspondingStage.isDefault === false) {
    //       delete step.stepId;
    //     } else {
    //       delete step.name;
    //       delete step.description;
    //     }
    //   });
    // } else {
    workflowSteps.forEach((step) => {
      if (step.stepId && isUuidPattern.test(step.stepId)) {
        delete step.stepId;
      } else {
        delete step.name;
        delete step.description;
      }
    });

    const payload: SaveLifeCyclePayload = {
      name: fieldData.name,
      description: fieldData.description,
      farmId: selectedFarmId,
      polyhouseId: polyhouseId ?? "",
      workflowInstanceSteps: workflowSteps,
    };

    if (lifeCycleId) {
      dispatch(
        PolyhouseActions.updateLifeCycle({
          payload,
          workflowInstancesId: lifeCycleId,
          polyhouseId,
          isRedirect: true,
        })
      );
    } else {
      dispatch(PolyhouseActions.addLifeCycle(payload));
    }
  };

  return (
    <Card>
      <div className="lifecycle_header_container">
        <div>
          <p className="heading2">
            <LifeCycleEditableField
              fieldName="name"
              value={fieldData.name}
              placeholder={getTranslation("global.namePlaceholder")}
              errorMsg={getTranslation("global.nameError")}
              stageList={finalList}
              handleSubmit={onFieldDataChange}
              dataTestid="name-input"
            >
              <p className="heading1">{fieldData?.name ?? "-"}</p>
            </LifeCycleEditableField>
          </p>
          <LifeCycleEditableField
            fieldName="description"
            value={fieldData?.description}
            placeholder={getTranslation("global.descriptionPlaceholder")}
            errorMsg={getTranslation("global.descriptionError")}
            stageList={finalList}
            handleSubmit={onFieldDataChange}
            dataTestid="description-input"
          >
            <p className="bodyText">
              {fieldData?.description
                ? fieldData.description
                : getTranslation(
                    "polyhouse.polyhouseDetails.lifecycle.enterLifeCycleDescription"
                  )}
            </p>
          </LifeCycleEditableField>
        </div>
        <div
          style={{
            display: "flex",
            gap: "20px",
            alignItems: "center",
          }}
        >
          {lifeCycleId && (
            <Dropdown
              trigger={["click"]}
              open={isMenuOpen}
              onOpenChange={setIsMenuOpen}
              placement="bottomRight"
              dropdownRender={() => (
                <div style={contentStyle}>
                  <Space style={{ padding: 3 }}>
                    <Popconfirm
                      title={getTranslation("global.areYouSure")}
                      okText={getTranslation("global.yes")}
                      cancelText={getTranslation("global.cancel")}
                      onCancel={() => setIsMenuOpen(false)}
                      onConfirm={deleteLifeCycle}
                    >
                      <Button
                        icon={<DeleteOutlined />}
                        type="primary"
                        label={getTranslation("global.delete")}
                        loading={loading}
                        style={{ padding: "0px 15px" }}
                        danger
                        iconPosition="start"
                      />
                    </Popconfirm>
                  </Space>
                </div>
              )}
              label={
                <BsThreeDots
                  style={{
                    cursor: "pointer",
                    marginRight: "10px",
                    marginTop: "8px",
                  }}
                  data-testid="polyhouse-threeDots-icon"
                  fontSize={20}
                />
              }
              isDownDropIconHide={true}
            />
          )}

          {lifeCycleId ? (
            isLifeCycleUpdateButtonDisable && (
              <Button
                label={getTranslation(
                  "polyhouse.polyhouseDetails.lifecycle.updateLifeCycle"
                )}
                onClick={handleSubmitLifeCycle}
                style={{ padding: "18px" }}
              />
            )
          ) : (
            <Button
              disabled={finalList.length === 0 || loading}
              label={getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.createLifeCycle"
              )}
              onClick={handleSubmitLifeCycle}
              loading={loading}
              style={{ padding: "18px" }}
            />
          )}

          <div style={{ height: "20px", width: "20px", marginTop: "-6px" }}>
            <IoClose
              className="close-icon"
              onClick={() => navigate(-1)}
              size={24}
            />
          </div>
        </div>
      </div>
      <FullAlertError error={lifeCycleCreateUpdateError} />
    </Card>
  );
};

export default Header;
