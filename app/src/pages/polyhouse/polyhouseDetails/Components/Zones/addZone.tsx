import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import Form, { useForm } from "@/components/common/form";
import Input from "@/components/common/input";
import Modal from "@/components/ui/modal";
import Select from "@/components/ui/select";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { removeByActionType } from "@/redux/error/errorAction";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import PolyhouseActions from "@/redux/polyhouse/action";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { FIELD_LEVEL_EXCEPTION } from "@/utilities/errorExceptions";
import { Form as AntdForm, Col, Row } from "antd";
import { useEffect, useState } from "react";
import {
  applyErrorsInModal,
  FARM_REGEX,
  nutrientDosing,
  wateringType,
  zoneSystemType,
} from "../../../../farm/CreateFarm/const";
import { Zone } from "@/pages/farm/types";
import { MdOutlineModeEdit } from "react-icons/md";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";

const selectError = makeSelectErrorModel();

const AddZone = ({ currentZone }: { currentZone?: Zone }) => {
  const dispatch = useAppDispatch();
  const [form] = useForm();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isActionDispatched, setIsActionDispatched] = useState(false);
  const selectedPolyhouse = useAppSelector(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );

  const handleCancel = () => {
    form.resetFields();
    setIsModalOpen(false);
    setIsActionDispatched(false);
  };

  const editError = useAppSelector((state) =>
    selectError(state, PolyhouseActions.UPDATE_ZONE_FINISHED, "")
  );

  const editLoading = useAppSelector((state) =>
    requestingSelector(state, [PolyhouseActions.UPDATE_ZONE], "")
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [PolyhouseActions.ADD_ZONE])
  );

  const error = useAppSelector((state) =>
    selectError(state, PolyhouseActions.ADD_ZONE_FINISHED)
  );

  useEffect(() => {
    form.resetFields();
  }, []);

  useEffect(() => {
    if (isModalOpen) {
      setIsActionDispatched(false);
    }
    dispatch(removeByActionType(PolyhouseActions.ADD_ZONE_FINISHED));
    dispatch(removeByActionType(PolyhouseActions.UPDATE_ZONE_FINISHED, ""));
  }, [isModalOpen]);

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        const newZone: any = {
          name: values.name,
          systemType: values.systemType,
          area: parseFloat(values.area),
          growingArea: {
            area: parseFloat(values[`growingArea.area`]),
            rowCount: parseFloat(values[`growingArea.rowCount`]),
            plantCountPerRow: parseFloat(
              values[`growingArea.plantCountPerRow`]
            ),
            nutrientDosing: values[`growingArea.nutrientDosing`],
            plantSpacing: parseFloat(values[`growingArea.plantSpacing`]),
            rowSpacing: parseFloat(values[`growingArea.rowSpacing`]),
            wateringType: values[`growingArea.wateringType`],
          },
        };
        if (currentZone) {
          dispatch(
            PolyhouseActions.updateZone(
              "",
              selectedPolyhouse.polyhouseId,
              currentZone.zoneId ? String(currentZone.zoneId) : "",
              { ...newZone }
            )
          );
        } else {
          dispatch(PolyhouseActions.addZone(newZone));
        }

        setIsActionDispatched(true);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (error && isModalOpen) {
      applyErrorsInModal(form, error.errors);
    }
  }, [error, isModalOpen]);

  useEffect(() => {
    if (editError && isModalOpen) {
      applyErrorsInModal(form, editError.errors);
    }
  }, [editError, isModalOpen]);

  useEffect(() => {
    if (
      !loading &&
      !error &&
      !editError &&
      isActionDispatched &&
      !editLoading
    ) {
      setIsModalOpen(false);
    }
  }, [loading, error, isActionDispatched, editError, editLoading]);

  useEffect(() => {
    if (currentZone && isModalOpen) {
      form.setFieldsValue({
        ...currentZone,
        "growingArea.area": currentZone.growingArea.area,
        "growingArea.rowCount": currentZone.growingArea.rowCount,
        "growingArea.plantCountPerRow":
          currentZone.growingArea.plantCountPerRow,
        "growingArea.nutrientDosing": currentZone.growingArea.nutrientDosing,
        "growingArea.plantSpacing": currentZone.growingArea.plantSpacing,
        "growingArea.rowSpacing": currentZone.growingArea.rowSpacing,
        "growingArea.wateringType": currentZone.growingArea.wateringType,
      });
    }
  }, [currentZone, isModalOpen]);

  return (
    <div>
      <div>
        {currentZone ? (
          <MdOutlineModeEdit
            style={{ cursor: "pointer", fontSize: "18px" }}
            onClick={() => {
              setIsModalOpen(true);
            }}
          />
        ) : (
          <Button
            label={getTranslation("farm.createFarm.polyhouse.zone.addZone")}
            onClick={() => {
              setIsModalOpen(true);
            }}
            style={{ padding: "none" }}
            loading={false}
            data-testid="polyhouse-addZone"
          />
        )}
      </div>
      <Modal
        title={
          currentZone
            ? `${getTranslation("farm.createFarm.polyhouse.zone.editZone")}`
            : `${getTranslation("farm.createFarm.polyhouse.zone.addZone")}`
        }
        open={isModalOpen}
        onCancel={handleCancel}
        onOk={handleOk}
        okText={
          currentZone
            ? `${getTranslation("global.update")}`
            : `${getTranslation("global.add")}`
        }
        //onClose={handleCancel}
        className="modal"
      >
        {error && error?.exception !== FIELD_LEVEL_EXCEPTION && (
          <FullAlertError error={error} />
        )}
        {editError && editError?.exception !== FIELD_LEVEL_EXCEPTION && (
          <FullAlertError error={editError} />
        )}
        <Form form={form} layout="vertical" style={{ marginTop: "20px" }}>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12}>
              <Input
                label={getTranslation("farm.createFarm.polyhouse.zone.name")}
                name={`name`}
                rules={[
                  {
                    required: true,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.nameMessage"
                    )}`,
                  },
                ]}
                placeholder={getTranslation(
                  "farm.createFarm.polyhouse.zone.namePlaceholder"
                )}
              />
            </Col>
            <Col xs={24} sm={12}>
              <AntdForm.Item
                label={getTranslation(
                  "farm.createFarm.polyhouse.zone.systemType"
                )}
                name={`systemType`}
                rules={[
                  {
                    required: true,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.systemTypeMessage"
                    )}`,
                  },
                ]}
              >
                <Select
                  data-testid="zone-systemType"
                  placeholder={getTranslation(
                    "farm.createFarm.polyhouse.zone.systemTypePlaceholder"
                  )}
                  options={zoneSystemType}
                />
              </AntdForm.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Input
                label={getTranslation(
                  "farm.createFarm.polyhouse.zone.zoneArea"
                )}
                type="number"
                name={`area`}
                rules={[
                  {
                    required: true,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.zoneAreaMessage"
                    )}`,
                  },
                  {
                    pattern: FARM_REGEX.number,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.zoneAreaRegexMessage"
                    )}`,
                  },
                ]}
                placeholder={getTranslation(
                  "farm.createFarm.polyhouse.zone.zoneAreaPlaceholder"
                )}
              />
            </Col>
            <Col xs={24} sm={12}>
              <Input
                label={getTranslation(
                  "farm.createFarm.polyhouse.zone.growArea"
                )}
                type="number"
                name={`growingArea.area`}
                rules={[
                  {
                    required: true,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.growAreaMessage"
                    )}`,
                  },
                  {
                    pattern: FARM_REGEX.number,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.growAreaRegexMessage"
                    )}`,
                  },
                ]}
                placeholder={getTranslation(
                  "farm.createFarm.polyhouse.zone.growAreaPlaceholder"
                )}
              />
            </Col>
            <Col xs={24} sm={12}>
              <Input
                label={getTranslation(
                  "farm.createFarm.polyhouse.zone.rowCount"
                )}
                type="number"
                name={`growingArea.rowCount`}
                rules={[
                  {
                    required: true,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.rowCountMessage"
                    )}`,
                  },
                  {
                    pattern: FARM_REGEX.number,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.rowCountRegexMessage"
                    )}`,
                  },
                ]}
                placeholder={getTranslation(
                  "farm.createFarm.polyhouse.zone.rowCountPlaceholder"
                )}
              />
            </Col>
            <Col xs={24} sm={12}>
              <Input
                label={getTranslation(
                  "farm.createFarm.polyhouse.zone.rowSpacing"
                )}
                type="number"
                name={`growingArea.rowSpacing`}
                rules={[
                  {
                    required: true,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.rowSpacingMessage"
                    )}`,
                  },
                  {
                    pattern: FARM_REGEX.number,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.rowSpacingRegexMessage"
                    )}`,
                  },
                ]}
                placeholder={getTranslation(
                  "farm.createFarm.polyhouse.zone.rowSpacingPlaceholder"
                )}
              />
            </Col>
            <Col xs={24} sm={12}>
              <Input
                label={getTranslation(
                  "farm.createFarm.polyhouse.zone.plantSpacing"
                )}
                type="number"
                name={`growingArea.plantSpacing`}
                rules={[
                  {
                    required: true,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.plantSpacingMessage"
                    )}`,
                  },
                  {
                    pattern: FARM_REGEX.number,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.plantSpacingRegexMessage"
                    )}`,
                  },
                ]}
                placeholder={getTranslation(
                  "farm.createFarm.polyhouse.zone.plantSpacingPlaceholder"
                )}
              />
            </Col>
            <Col xs={24} sm={12}>
              <Input
                label={getTranslation(
                  "farm.createFarm.polyhouse.zone.plantCountPerRow"
                )}
                type="number"
                name={`growingArea.plantCountPerRow`}
                rules={[
                  {
                    required: true,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.plantCountPerRowMessage"
                    )}`,
                  },
                  {
                    pattern: FARM_REGEX.number,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.plantCountPerRowRegexMessage"
                    )}`,
                  },
                ]}
                placeholder={getTranslation(
                  "farm.createFarm.polyhouse.zone.plantCountPerRowPlaceholder"
                )}
              />
            </Col>
            <Col xs={24} sm={12}>
              <AntdForm.Item
                label={getTranslation(
                  "farm.createFarm.polyhouse.zone.nutrientDosing"
                )}
                name="growingArea.nutrientDosing"
                rules={[
                  {
                    required: true,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.nutrientDosingMessage"
                    )}`,
                  },
                ]}
              >
                <Select
                  placeholder={getTranslation(
                    "farm.createFarm.polyhouse.zone.nutrientDosingPlaceholder"
                  )}
                  options={nutrientDosing}
                />
              </AntdForm.Item>
            </Col>
            <Col xs={24} sm={12}>
              <AntdForm.Item
                label={getTranslation(
                  "farm.createFarm.polyhouse.zone.wateringType"
                )}
                name={`growingArea.wateringType`}
                rules={[
                  {
                    required: true,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.wateringTypeMessage"
                    )}`,
                  },
                ]}
              >
                <Select
                  placeholder={getTranslation(
                    "farm.createFarm.polyhouse.zone.wateringTypePlaceholder"
                  )}
                  data-testid="zone-wateringType"
                  options={wateringType}
                />
              </AntdForm.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};

export default AddZone;
