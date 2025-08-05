import { Card, Tabs, Collapse, Popconfirm } from "antd";
import {
  PlantPhysiology as PlantPhysiologyType,
  WorkflowInstanceStep,
} from "@/pages/polyhouse/types";
import "./style.scss";
import { MdKeyboardArrowRight } from "react-icons/md";
import { DeleteOutlined } from "@ant-design/icons";
import EditablePlantPhysiologyField from "./editablePlantPhysiologyFields";
import { useParams } from "react-router-dom";
import { useAppDispatch } from "@/hooks/redux";
import PolyhouseActions from "@/redux/polyhouse/action";
import { getTranslation } from "@/translation/i18n";

interface PlantPhysiologyDataProps {
  data: PlantPhysiologyType;
}

const renderGrowthParameters = (
  params: any,
  plantId: string,
  stepId: string,
  polyhouseId: string,
  workflowId: string
) => {
  const parameterPairs = [
    {
      value: params.rootBiomass,
      unit: params.rootBiomassUnit,
      label: `${getTranslation("polyhouse.plantPhysiology.field.rootBiomass")}`,
      fieldName: "rootBiomass",
    },
    {
      value: params.shootBiomass,
      unit: params.shootBiomassUnit,
      label: `${getTranslation(
        "polyhouse.plantPhysiology.field.shootBiomass"
      )}`,
      fieldName: "shootBiomass",
    },
    {
      value: params.leafArea,
      unit: params.leafAreaUnit,
      label: `${getTranslation("polyhouse.plantPhysiology.field.leafArea")}`,
      fieldName: "leafArea",
    },
    {
      value: params.plantHeight,
      unit: params.plantHeightUnit,
      label: `${getTranslation("polyhouse.plantPhysiology.field.plantHeight")}`,
      fieldName: "plantHeight",
    },
    {
      value: params.leafCount,
      label: `${getTranslation("polyhouse.plantPhysiology.field.leafCount")}`,
      fieldName: "leafCount",
    },
    {
      value: params.nodeCount,
      label: `${getTranslation("polyhouse.plantPhysiology.field.nodeCount")}`,
      fieldName: "nodeCount",
    },
    {
      value: params.flowerCount,
      label: `${getTranslation("polyhouse.plantPhysiology.field.flowerCount")}`,
      fieldName: "flowerCount",
    },
    {
      value: params.fruitCount,
      label: `${getTranslation("polyhouse.plantPhysiology.field.fruitCount")}`,
      fieldName: "fruitCount",
    },
    {
      value: params.shootCount,
      label: `${getTranslation("polyhouse.plantPhysiology.field.shootCount")}`,
      fieldName: "shootCount",
    },
    {
      value: params.headDiameter,
      unit: params.headDiameterUnit,
      label: `${getTranslation(
        "polyhouse.plantPhysiology.field.headDiameter"
      )}`,
      fieldName: "headDiameter",
    },
    {
      value: params.stemDiameter,
      unit: params.stemDiameterUnit,
      label: `${getTranslation(
        "polyhouse.plantPhysiology.field.stemDiameter"
      )}`,
      fieldName: "stemDiameter",
    },
    {
      value: params.plantWeight,
      unit: params.plantWeightUnit,
      label: `${getTranslation("polyhouse.plantPhysiology.field.plantWeight")}`,
      fieldName: "plantWeight",
    },
  ];

  return (
    <div className="parameter-grid">
      {parameterPairs.map(({ value, unit, label, fieldName }, index) => (
        <div key={index} className="parameter-item">
          <span className="parameter-label">{label}:</span>
          <EditablePlantPhysiologyField
            fieldName={fieldName}
            value={value}
            type="string"
            isParseField
            parameterType="growth"
            plantId={plantId}
            workflowId={workflowId}
            workflowStepId={stepId}
            polyhouseId={polyhouseId}
          >
            <span className="parameter-value">
              {value ? `${value} ${unit || ""}` : "-"}
            </span>
          </EditablePlantPhysiologyField>
        </div>
      ))}
    </div>
  );
};

const renderVisualParameters = (
  params: any,
  plantId: string,
  stepId: string,
  polyhouseId: string,
  workflowId: string
) => {
  const parameterPairs = [
    {
      value: params.leafColor,
      label: `${getTranslation("polyhouse.plantPhysiology.field.leafColor")}`,
      fieldName: "leafColor",
    },
    {
      value: params.wiltingSymptoms,
      label: `${getTranslation(
        "polyhouse.plantPhysiology.field.wiltingSymptoms"
      )}`,
      fieldName: "wiltingSymptoms",
    },
  ];

  return (
    <div className="parameter-grid">
      {parameterPairs.map(({ value, label, fieldName }, index) => (
        <div key={index} className="parameter-item">
          <span className="parameter-label">{label}:</span>
          <EditablePlantPhysiologyField
            fieldName={fieldName}
            value={value}
            type="string"
            parameterType="visual"
            plantId={plantId}
            workflowId={workflowId}
            workflowStepId={stepId}
            polyhouseId={polyhouseId}
          >
            <span className="parameter-value">{value ? `${value}` : "-"}</span>
          </EditablePlantPhysiologyField>
        </div>
      ))}
    </div>
  );
};

const renderFunctionalParameters = (
  params: any,
  plantId: string,
  stepId: string,
  polyhouseId: string,
  workflowId: string
) => {
  const parameterPairs = [
    {
      value: params.spadValue,
      unit: params.spadUnit,
      label: `${getTranslation("polyhouse.plantPhysiology.field.spadValue")}`,
      fieldName: "spadValue",
    },
  ];
  return (
    <div className="parameter-grid">
      {parameterPairs.map(({ value, unit, label, fieldName }, index) => (
        <div key={index} className="parameter-item">
          <span className="parameter-label">{label}:</span>
          <EditablePlantPhysiologyField
            fieldName={fieldName}
            value={value}
            type="string"
            isParseField
            parameterType="functional"
            plantId={plantId}
            workflowId={workflowId}
            workflowStepId={stepId}
            polyhouseId={polyhouseId}
          >
            <span className="parameter-value">
              {value ? `${value} ${unit || ""}` : "-"}
            </span>
          </EditablePlantPhysiologyField>
        </div>
      ))}
    </div>
  );
};

const ParameterSection = ({
  parameters,
  type,
  plantId,
  stepId,
  polyhouseId,
  workflowId,
}: {
  parameters: Record<string, any>;
  type: "growth" | "visual" | "functional";
  plantId: string;
  stepId: string;
  polyhouseId: string;
  workflowId: string;
}) => {
  const renderContent = () => {
    switch (type) {
      case "growth":
        return renderGrowthParameters(
          parameters,
          plantId,
          stepId,
          polyhouseId,
          workflowId
        );
      case "visual":
        return renderVisualParameters(
          parameters,
          plantId,
          stepId,
          polyhouseId,
          workflowId
        );
      case "functional":
        return renderFunctionalParameters(
          parameters,
          plantId,
          stepId,
          polyhouseId,
          workflowId
        );
      default:
        return null;
    }
  };

  return <div className="parameter-section">{renderContent()}</div>;
};

const PlantPhysiologyData = ({
  data,
  currentStage,
}: PlantPhysiologyDataProps & {
  currentStage: WorkflowInstanceStep | undefined;
}) => {
  const { polyhouseId, lifeCycleId: workflowInstancesId } = useParams();
  const dispatch = useAppDispatch();
  const handleDelete = () => {
    if (polyhouseId && workflowInstancesId && currentStage?.stepId && data.id) {
      dispatch(
        PolyhouseActions.deletePlantPhysiology({
          polyhouseId,
          workflowId: workflowInstancesId,
          workflowStepId: currentStage.stepId,
          plantId: data.id,
        })
      );
    }
  };

  return (
    <Collapse
      className="physiology-collapse"
      expandIcon={({ isActive }) => (
        <MdKeyboardArrowRight
          style={{
            rotate: isActive ? "90deg" : "0deg",
            fontSize: "20px",
          }}
        />
      )}
      items={[
        {
          key: data.id || data.plantNumber,
          label: (
            <div className="collapse-header">
              <span className="plant-number">{data.plantNumber}</span>
              <Popconfirm
                title={getTranslation("polyhouse.plantPhysiology.deleteTitle")}
                description={getTranslation(
                  "polyhouse.plantPhysiology.deleteConfirm"
                )}
                onConfirm={handleDelete}
                okText={getTranslation("global.yes")}
                cancelText={getTranslation("global.no")}
                placement="top"
              >
                <DeleteOutlined
                  className="delete-icon"
                  onClick={(e) => e.stopPropagation()}
                />
              </Popconfirm>
            </div>
          ),
          children: (
            <Card className="physiology-card">
              <div className="physiology-content">
                <Tabs
                  defaultActiveKey="1"
                  tabPosition="top"
                  className="physiology-tabs"
                  items={[
                    {
                      key: "1",
                      label: `${getTranslation(
                        "polyhouse.plantPhysiology.params.growth"
                      )}`,
                      children: (
                        <ParameterSection
                          type="growth"
                          parameters={data.growthParameters || {}}
                          plantId={data.id!}
                          stepId={currentStage?.stepId!}
                          polyhouseId={polyhouseId!}
                          workflowId={workflowInstancesId!}
                        />
                      ),
                    },
                    {
                      key: "2",
                      label: `${getTranslation(
                        "polyhouse.plantPhysiology.params.visual"
                      )}`,
                      children: (
                        <ParameterSection
                          type="visual"
                          parameters={data.visualParameters || {}}
                          plantId={data.id!}
                          stepId={currentStage?.stepId!}
                          polyhouseId={polyhouseId!}
                          workflowId={workflowInstancesId!}
                        />
                      ),
                    },
                    {
                      key: "3",
                      label: `${getTranslation(
                        "polyhouse.plantPhysiology.params.functional"
                      )}`,
                      children: (
                        <ParameterSection
                          type="functional"
                          parameters={data.functionalParameters || {}}
                          plantId={data.id!}
                          stepId={currentStage?.stepId!}
                          polyhouseId={polyhouseId!}
                          workflowId={workflowInstancesId!}
                        />
                      ),
                    },
                  ]}
                  tabBarStyle={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                />
              </div>
            </Card>
          ),
        },
      ]}
    />
  );
};

const PlantPhysiology = ({
  physiologyData,
  currentStage,
}: {
  physiologyData: PlantPhysiologyType[];
  currentStage: WorkflowInstanceStep | undefined;
}) => {
  if (!physiologyData || physiologyData.length === 0) {
    return (
      <div className="no-data-message">
        {getTranslation("polyhouse.plantPhysiology.noData")}
      </div>
    );
  }

  return (
    <div className="plant-physiology-container">
      {physiologyData.map((data, index) => (
        <PlantPhysiologyData
          key={data.id || index}
          data={data}
          currentStage={currentStage}
        />
      ))}
    </div>
  );
};

export default PlantPhysiology;
