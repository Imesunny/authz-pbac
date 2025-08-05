import Button from "@/components/common/button";
import { Modal, Tabs } from "antd";
import { Form as AntdForm } from "antd";
import { useEffect, useState } from "react";
import { PlantPhysiology, WorkflowInstanceStep } from "../../../../types";
import Input from "@/components/common/input";
import { useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import PolyhouseActions from "@/redux/polyhouse/action";
import { useAppSelector } from "@/hooks/redux";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import { FIELD_LEVEL_EXCEPTION } from "@/utilities/errorExceptions";
import { applyErrorsToFields } from "@/utilities/formUtils";
import Form from "@/components/common/form";
import Select from "@/components/ui/select";
import { getTranslation } from "@/translation/i18n";

const selectError = makeSelectErrorModel();

// Pattern for validating numbers
const NUMBER_REGEX = /^-?\d*(\.\d+)?$/;

interface AddPlantPhysiologyProps {
  currentStage: WorkflowInstanceStep | undefined;
}

const AddPlantPhysiology = ({ currentStage }: AddPlantPhysiologyProps) => {
  const { polyhouseId, lifeCycleId: workflowInstancesId } = useParams();
  const dispatch = useDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = AntdForm.useForm();

  const error = useAppSelector((state) =>
    selectError(state, PolyhouseActions.ADD_PLANT_PHYSIOLOGY_FINISHED)
  );

  const plantNumbers = Array.from({ length: 5 }, (_, i) => ({
    value: `Plant sample ${i + 1}`,
    label: `Plant sample ${i + 1}`,
  }));

  const handleSubmit = (values: { [k: string]: any }) => {
    form
      .validateFields()
      .then(() => {
        // Transform form values to match PlantPhysiology type structure
        const formattedValues: PlantPhysiology = {
          plantNumber: values.plantNumber,
          growthParameters: {},
          visualParameters: {},
          functionalParameters: {},
        };

        Object.keys(values).forEach((key) => {
          if (key.startsWith("growthParameters.")) {
            const paramKey = key.replace("growthParameters.", "");
            if (paramKey && values[key] !== undefined) {
              (formattedValues.growthParameters as Record<string, any>)[
                paramKey
              ] = Number(values[key]);
            }
          } else if (key.startsWith("visualParameters.")) {
            const paramKey = key.replace("visualParameters.", "");
            if (paramKey && values[key] !== undefined) {
              (formattedValues.visualParameters as Record<string, any>)[
                paramKey
              ] = values[key];
            }
          } else if (key.startsWith("functionalParameters.")) {
            const paramKey = key.replace("functionalParameters.", "");
            if (paramKey && values[key] !== undefined) {
              (formattedValues.functionalParameters as Record<string, any>)[
                paramKey
              ] = Number(values[key]);
            }
          }
        });

        // Remove empty object keys from formattedValues
        if (Object.keys(formattedValues.growthParameters || {}).length === 0) {
          delete formattedValues.growthParameters;
        }

        if (Object.keys(formattedValues.visualParameters || {}).length === 0) {
          delete formattedValues.visualParameters;
        }

        if (
          Object.keys(formattedValues.functionalParameters || {}).length === 0
        ) {
          delete formattedValues.functionalParameters;
        }

        if (polyhouseId && workflowInstancesId && currentStage?.stepId) {
          dispatch(
            PolyhouseActions.addPlantPhysiology({
              payload: formattedValues,
              polyhouseId,
              workflowId: workflowInstancesId,
              workflowStepId: currentStage.stepId,
              handleModalClose: () => {
                setIsModalOpen(false);
                form.resetFields();
              },
            })
          );
        }
      })
      .catch((error) => {
        // Form validation failed
        console.error("Form validation failed:", error);
      });
  };

  useEffect(() => {
    if (!isModalOpen) {
      form.resetFields();
    }
  }, [isModalOpen]);

  useEffect(() => {
    if (error && isModalOpen) {
      applyErrorsToFields(form, error.errors);
    }
  }, [error, isModalOpen]);

  return (
    <>
      <Button
        label={getTranslation("polyhouse.plantPhysiology.addButton")}
        style={{ padding: "none", cursor: "pointer" }}
        onClick={() => setIsModalOpen(true)}
      />

      <Modal
        title={getTranslation("polyhouse.plantPhysiology.modalTitle")}
        open={isModalOpen}
        onOk={form.submit}
        onCancel={() => setIsModalOpen(false)}
        width={600}
        className="plant-physiology-modal"
        okText={getTranslation("global.add")}
        cancelText={getTranslation("global.cancel")}
      >
        {error && error?.exception !== FIELD_LEVEL_EXCEPTION && (
          <FullAlertError error={error} />
        )}
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="plant-physiology-form"
        >
          <AntdForm.Item
            label={getTranslation("polyhouse.plantPhysiology.plantNumber")}
            name="plantNumber"
            rules={[
              {
                required: true,
                message: `${getTranslation(
                  "polyhouse.plantPhysiology.plantNumberRequired"
                )}`,
              },
            ]}
          >
            <Select
              placeholder={getTranslation(
                "polyhouse.plantPhysiology.selectPlantNumber"
              )}
              options={plantNumbers}
            />
          </AntdForm.Item>

          <div className="tabs-container">
            <Tabs
              defaultActiveKey="1"
              items={[
                {
                  key: "1",
                  label: `${getTranslation(
                    "polyhouse.plantPhysiology.growthParameters"
                  )}`,
                  children: (
                    <div className="tab-content-scroll">
                      <div className="parameters-grid">
                        <Input
                          label={getTranslation(
                            "polyhouse.plantPhysiology.growth.rootBiomass"
                          )}
                          name={"growthParameters.rootBiomass"}
                          rules={[
                            {
                              pattern: NUMBER_REGEX,
                              message: `${getTranslation(
                                "polyhouse.plantPhysiology.enterValidNumber"
                              )}`,
                            },
                          ]}
                          placeholder={getTranslation(
                            "polyhouse.plantPhysiology.growth.rootBiomassPlaceholder"
                          )}
                        />
                        <Input
                          label={getTranslation(
                            "polyhouse.plantPhysiology.growth.shootBiomass"
                          )}
                          name={"growthParameters.shootBiomass"}
                          rules={[
                            {
                              pattern: NUMBER_REGEX,
                              message: `${getTranslation(
                                "polyhouse.plantPhysiology.enterValidNumber"
                              )}`,
                            },
                          ]}
                          placeholder={getTranslation(
                            "polyhouse.plantPhysiology.growth.shootBiomassPlaceholder"
                          )}
                        />
                        <Input
                          label={getTranslation(
                            "polyhouse.plantPhysiology.growth.leafArea"
                          )}
                          name={"growthParameters.leafArea"}
                          rules={[
                            {
                              pattern: NUMBER_REGEX,
                              message: `${getTranslation(
                                "polyhouse.plantPhysiology.enterValidNumber"
                              )}`,
                            },
                          ]}
                          placeholder={getTranslation(
                            "polyhouse.plantPhysiology.growth.leafAreaPlaceholder"
                          )}
                        />
                        <Input
                          label={getTranslation(
                            "polyhouse.plantPhysiology.growth.plantHeight"
                          )}
                          name={"growthParameters.plantHeight"}
                          rules={[
                            {
                              pattern: NUMBER_REGEX,
                              message: `${getTranslation(
                                "polyhouse.plantPhysiology.enterValidNumber"
                              )}`,
                            },
                          ]}
                          placeholder={getTranslation(
                            "polyhouse.plantPhysiology.growth.plantHeightPlaceholder"
                          )}
                        />
                        <Input
                          label={getTranslation(
                            "polyhouse.plantPhysiology.growth.leafCount"
                          )}
                          name={"growthParameters.leafCount"}
                          rules={[
                            {
                              pattern: NUMBER_REGEX,
                              message: `${getTranslation(
                                "polyhouse.plantPhysiology.enterValidNumber"
                              )}`,
                            },
                          ]}
                          placeholder={getTranslation(
                            "polyhouse.plantPhysiology.growth.leafCountPlaceholder"
                          )}
                        />
                        <Input
                          label={getTranslation(
                            "polyhouse.plantPhysiology.growth.nodeCount"
                          )}
                          name={"growthParameters.nodeCount"}
                          rules={[
                            {
                              pattern: NUMBER_REGEX,
                              message: `${getTranslation(
                                "polyhouse.plantPhysiology.enterValidNumber"
                              )}`,
                            },
                          ]}
                          placeholder={getTranslation(
                            "polyhouse.plantPhysiology.growth.nodeCountPlaceholder"
                          )}
                        />
                        <Input
                          label={getTranslation(
                            "polyhouse.plantPhysiology.growth.flowerCount"
                          )}
                          name={"growthParameters.flowerCount"}
                          rules={[
                            {
                              pattern: NUMBER_REGEX,
                              message: `${getTranslation(
                                "polyhouse.plantPhysiology.enterValidNumber"
                              )}`,
                            },
                          ]}
                          placeholder={getTranslation(
                            "polyhouse.plantPhysiology.growth.flowerCountPlaceholder"
                          )}
                        />
                        <Input
                          label={getTranslation(
                            "polyhouse.plantPhysiology.growth.fruitCount"
                          )}
                          name={"growthParameters.fruitCount"}
                          rules={[
                            {
                              pattern: NUMBER_REGEX,
                              message: `${getTranslation(
                                "polyhouse.plantPhysiology.enterValidNumber"
                              )}`,
                            },
                          ]}
                          placeholder={getTranslation(
                            "polyhouse.plantPhysiology.growth.fruitCountPlaceholder"
                          )}
                        />
                        <Input
                          label={getTranslation(
                            "polyhouse.plantPhysiology.growth.shootCount"
                          )}
                          name={"growthParameters.shootCount"}
                          rules={[
                            {
                              pattern: NUMBER_REGEX,
                              message: `${getTranslation(
                                "polyhouse.plantPhysiology.enterValidNumber"
                              )}`,
                            },
                          ]}
                          placeholder={getTranslation(
                            "polyhouse.plantPhysiology.growth.shootCountPlaceholder"
                          )}
                        />
                        <Input
                          label={getTranslation(
                            "polyhouse.plantPhysiology.growth.headDiameter"
                          )}
                          name={"growthParameters.headDiameter"}
                          rules={[
                            {
                              pattern: NUMBER_REGEX,
                              message: `${getTranslation(
                                "polyhouse.plantPhysiology.enterValidNumber"
                              )}`,
                            },
                          ]}
                          placeholder={getTranslation(
                            "polyhouse.plantPhysiology.growth.headDiameterPlaceholder"
                          )}
                        />
                        <Input
                          label={getTranslation(
                            "polyhouse.plantPhysiology.growth.stemDiameter"
                          )}
                          name={"growthParameters.stemDiameter"}
                          rules={[
                            {
                              pattern: NUMBER_REGEX,
                              message: `${getTranslation(
                                "polyhouse.plantPhysiology.enterValidNumber"
                              )}`,
                            },
                          ]}
                          placeholder={getTranslation(
                            "polyhouse.plantPhysiology.growth.stemDiameterPlaceholder"
                          )}
                        />
                        <Input
                          label={getTranslation(
                            "polyhouse.plantPhysiology.growth.plantWeight"
                          )}
                          name={"growthParameters.plantWeight"}
                          rules={[
                            {
                              pattern: NUMBER_REGEX,
                              message: `${getTranslation(
                                "polyhouse.plantPhysiology.enterValidNumber"
                              )}`,
                            },
                          ]}
                          placeholder={getTranslation(
                            "polyhouse.plantPhysiology.growth.plantWeightPlaceholder"
                          )}
                        />
                      </div>
                    </div>
                  ),
                },
                {
                  key: "2",
                  label: `${getTranslation(
                    "polyhouse.plantPhysiology.visualParameters"
                  )}`,
                  children: (
                    <div className="tab-content-scroll">
                      <div className="parameters-grid">
                        <Input
                          label={getTranslation(
                            "polyhouse.plantPhysiology.visual.leafColor"
                          )}
                          name={"visualParameters.leafColor"}
                          placeholder={getTranslation(
                            "polyhouse.plantPhysiology.visual.leafColorPlaceholder"
                          )}
                        />
                        <Input
                          label={getTranslation(
                            "polyhouse.plantPhysiology.visual.wiltingSymptoms"
                          )}
                          name={"visualParameters.wiltingSymptoms"}
                          placeholder={getTranslation(
                            "polyhouse.plantPhysiology.visual.wiltingSymptomsPlaceholder"
                          )}
                        />
                      </div>
                    </div>
                  ),
                },
                {
                  key: "3",
                  label: `${getTranslation(
                    "polyhouse.plantPhysiology.functionalParameters"
                  )}`,
                  children: (
                    <div className="tab-content-scroll">
                      <div className="parameters-grid">
                        <Input
                          label={getTranslation(
                            "polyhouse.plantPhysiology.functional.spadValue"
                          )}
                          name={"functionalParameters.spadValue"}
                          rules={[
                            {
                              pattern: NUMBER_REGEX,
                              message: `${getTranslation(
                                "polyhouse.plantPhysiology.enterValidNumber"
                              )}`,
                            },
                          ]}
                          placeholder={getTranslation(
                            "polyhouse.plantPhysiology.functional.spadValuePlaceholder"
                          )}
                        />
                      </div>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </Form>
      </Modal>
    </>
  );
};

export default AddPlantPhysiology;
