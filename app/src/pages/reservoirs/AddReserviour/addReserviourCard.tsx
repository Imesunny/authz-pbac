import Form, { FormItem } from "@/components/common/form";
import Input from "@/components/common/input";
import Select from "@/components/ui/select";
import { useAppSelector } from "@/hooks/redux";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import ReservoirActions from "@/redux/reservoir/action";
import { getTranslation } from "@/translation/i18n";
import { Col, Row } from "antd";
import { FormInstance } from "antd/lib";
import { useEffect } from "react";
import {
  FARM_REGEX,
  applyErrorsToFields,
  reservoirType,
} from "../../farm/CreateFarm/const";

const selectError = makeSelectErrorModel();

interface AddReserviourCard {
  form: FormInstance;
}

const AddReserviourCard = ({ form }: AddReserviourCard) => {
  const error = useAppSelector((state) =>
    selectError(state, ReservoirActions.ADD_RESERVOIR_FINISHED)
  );

  useEffect(() => {
    if (error) applyErrorsToFields(form, error.errors, "reservoirs");
  }, [error]);

  return (
    <Form data-testid="reservoir-form" form={form} layout="vertical">
      <Row gutter={24}>
        <Col span={24}>
          <Input
            label={getTranslation("global.name")}
            name={`name`}
            rules={[
              {
                required: true,
                message: `${getTranslation(
                  "farm.createFarm.addFarm.nameMessage"
                )}`,
              },
            ]}
            placeholder={getTranslation(
              "farm.createFarm.addFarm.namePlaceholder"
            )}
          />
        </Col>
      </Row>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12}>
          <Input
            label={getTranslation(
              "farm.createFarm.reservoir.reservoirCapacity"
            )}
            name={`reservoirCapacity`}
            rules={[
              {
                required: true,
                message: `${getTranslation(
                  "farm.createFarm.reservoir.reservoirCapacityMessage"
                )}`,
              },
              {
                pattern: FARM_REGEX.wholeNumber,
                message: `${getTranslation(
                  "farm.createFarm.reservoir.reservoirCapacityRegexMessage"
                )}`,
              },
            ]}
            placeholder={getTranslation(
              "farm.createFarm.reservoir.reservoirCapacityPlaceholder"
            )}
          />
        </Col>
        <Col xs={24} sm={12}>
          <FormItem
            label={getTranslation("farm.createFarm.reservoir.type")}
            name={`type`}
            rules={[
              {
                required: true,
                message: `${getTranslation(
                  "farm.createFarm.reservoir.typeMessage"
                )}`,
              },
            ]}
          >
            <Select
              placeholder={getTranslation(
                "farm.createFarm.reservoir.typePlaceholder"
              )}
              options={reservoirType}
            />
          </FormItem>
        </Col>
      </Row>
    </Form>
  );
};

export default AddReserviourCard;
