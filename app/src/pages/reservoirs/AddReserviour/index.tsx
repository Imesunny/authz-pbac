import Button from "@/components/common/button";
import { useForm } from "@/components/common/form";
import Card from "@/components/ui/card";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { removeByActionType } from "@/redux/error/errorAction";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import requestingSelector from "@/redux/requesting/requestingSelector";
import ReservoirActions from "@/redux/reservoir/action";
import { getTranslation } from "@/translation/i18n";
import { successToast } from "@/utilities/toast";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Reservoir } from "../../farm/types";
import AddReserviourCard from "./addReserviourCard";
import { Flex } from "antd";

const selectError = makeSelectErrorModel();

const AddReservoir = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form] = useForm();
  const [isActionDispatched, setIsActionDispatched] = useState(false);

  const loading = useAppSelector((state) =>
    requestingSelector(state, [ReservoirActions.ADD_RESERVOIR])
  );

  const error = useAppSelector((state) =>
    selectError(state, ReservoirActions.ADD_RESERVOIR_FINISHED)
  );

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        const newReservoir: Reservoir = {
          name: values.name,
          reservoirCapacity: parseFloat(values.reservoirCapacity),
          type: values.type,
        };

        dispatch(ReservoirActions.addReservoir(newReservoir));
        setIsActionDispatched(true);
      })
      .catch(() => {});
  };

  const goBack = () => {
    dispatch(removeByActionType(ReservoirActions.ADD_RESERVOIR_FINISHED));
    navigate(routePaths.reservoirs);
  };

  useEffect(() => {
    if (!loading && isActionDispatched) {
      if (!error) {
        goBack();
        successToast(getTranslation("reservoir.reservoirSuccessfulText"));
      }
    }
  }, [loading, error, isActionDispatched]);

  return (
    <div>
      <Card
        title={getTranslation("farm.createFarm.addFarm.addReservoir")}
        bordered={false}
        className="shadow-box"
      >
        <AddReserviourCard form={form} />
      </Card>
      <Flex gap={20} justify="flex-end" style={{ marginTop: "20px" }}>
        <Button
          label={getTranslation("global.cancel")}
          type="default"
          style={{ width: "20%", minWidth: "100px" }}
          onClick={goBack}
          data-testid="addRerservoir-cancelButton"
        />
        <Button
          loading={loading}
          label={getTranslation("global.add")}
          type="primary"
          htmlType="submit"
          onClick={handleOk}
          style={{ width: "20%" }}
          data-testid="addRerservoir-addButton"
        />
      </Flex>
    </div>
  );
};

export default AddReservoir;
