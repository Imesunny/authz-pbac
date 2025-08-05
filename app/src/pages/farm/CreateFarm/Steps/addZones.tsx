import { useState, useEffect } from "react";
import { Col, Row, Form as AntdForm } from "antd";
import Input from "@/components/common/input";
import Button from "@/components/common/button";
import Modal from "@/components/ui/modal";
import ZoneCard from "./zoneCard";
import Form, { useForm } from "@/components/common/form";
import Select from "@/components/ui/select";
import {
  FARM_REGEX,
  applyErrorsToCardFields,
  nutrientDosing,
  plotNutrientDosing,
  wateringType,
  zoneSystemType,
} from "../const";
import { getTranslation } from "@/translation/i18n";
import { Zone } from "../../types";
import { errorDetail } from "@/types/error";

interface AddZonesProps {
  polyhouseKey: number;
  zones: Zone[];
  addZone: (polyhouseKey: number, newZone: Zone) => void;
  updateZones: (polyhouseKey: number, updatedZones: Zone[]) => void;
  errors: errorDetail[];
  isFarmTypeOpen?: boolean;
}

const AddZones = ({
  polyhouseKey,
  zones,
  addZone,
  updateZones,
  errors,
  isFarmTypeOpen,
}: AddZonesProps) => {
  const [form] = useForm();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentZone, setCurrentZone] = useState<Zone | null>(null);

  const handleCancel = () => {
    form.resetFields();
    setIsModalOpen(false);
    setCurrentZone(null);
  };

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
          key: currentZone ? currentZone.key : zones.length,
        };

        if (currentZone) {
          const updatedZones = zones.map((zone: any) =>
            zone.key === currentZone.key ? newZone : zone
          );
          updateZones(polyhouseKey, updatedZones);
        } else {
          addZone(polyhouseKey, newZone);
        }

        form.resetFields();
        setIsModalOpen(false);
        setCurrentZone(null);
      })
      .catch(() => {});
  };

  const handleEdit = (zone: Zone) => {
    form.setFieldsValue({
      ...zone,
      "growingArea.area": zone.growingArea.area,
      "growingArea.rowCount": zone.growingArea.rowCount,
      "growingArea.plantCountPerRow": zone.growingArea.plantCountPerRow,
      "growingArea.nutrientDosing": zone.growingArea.nutrientDosing,
      "growingArea.plantSpacing": zone.growingArea.plantSpacing,
      "growingArea.rowSpacing": zone.growingArea.rowSpacing,
      "growingArea.wateringType": zone.growingArea.wateringType,
    });
    setCurrentZone(zone);
    setIsModalOpen(true);
  };

  useEffect(() => {
    if (errors && currentZone) {
      applyErrorsToCardFields(form, errors, String(currentZone.key), "zones");
    }
  }, [errors, currentZone]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleDelete = (zoneKey: any) => {
    const updatedZones = zones.filter((zone) => zone.key !== zoneKey);
    updateZones(polyhouseKey, updatedZones);
  };

  return (
    <div>
      <div style={{ width: "150px", marginLeft: "auto" }}>
        <Button
          label={getTranslation("farm.createFarm.polyhouse.zone.addZone")}
          onClick={() => {
            setIsModalOpen(true);
          }}
          loading={false}
          data-testid="zone-openModal-button"
        />
      </div>

      <ZoneCard
        zones={zones}
        onEdit={handleEdit}
        onDelete={handleDelete}
        errors={errors}
      />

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
        // onClose={handleCancel}
        className="modal"
      >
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
                type="number"
                label={getTranslation(
                  "farm.createFarm.polyhouse.zone.growArea"
                )}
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
                type="number"
                label={getTranslation(
                  "farm.createFarm.polyhouse.zone.rowCount"
                )}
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
                type="number"
                label={getTranslation(
                  "farm.createFarm.polyhouse.zone.rowSpacing"
                )}
                name={`growingArea.rowSpacing`}
                rules={[
                  {
                    required: true,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.rowSpacingMessage"
                    )}`,
                  },
                  {
                    pattern: FARM_REGEX.wholeNumber,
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
                type="number"
                label={getTranslation(
                  "farm.createFarm.polyhouse.zone.plantSpacing"
                )}
                name={`growingArea.plantSpacing`}
                rules={[
                  {
                    required: true,
                    message: `${getTranslation(
                      "farm.createFarm.polyhouse.zone.plantSpacingMessage"
                    )}`,
                  },
                  {
                    pattern: FARM_REGEX.wholeNumber,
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
                type="number"
                label={getTranslation(
                  "farm.createFarm.polyhouse.zone.plantCountPerRow"
                )}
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
                  options={isFarmTypeOpen ? plotNutrientDosing : nutrientDosing}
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

export default AddZones;
