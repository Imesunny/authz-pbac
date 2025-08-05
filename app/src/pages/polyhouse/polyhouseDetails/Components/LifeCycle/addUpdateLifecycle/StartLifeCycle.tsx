import Button from "@/components/common/button";
import DatePicker from "@/components/common/DatePicker";
import FullAlertError from "@/components/common/error/FullAlertError";
import Form, { FormItem, useForm } from "@/components/common/form";
import Input from "@/components/common/input";
import Select from "@/components/ui/select";
import { CURRENCY } from "@/config/consts";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { Inventory } from "@/pages/inventory/types";
import { StartLifeCyclePayload } from "@/pages/polyhouse/types";
import {
  workflowStage,
  workflowStageNurseries,
  workflowStageZones,
} from "@/pages/workflow/types";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmSelectors from "@/redux/farm/farmSelectors";
import InventoryActions from "@/redux/inventory/actions";
import InventorySelectors from "@/redux/inventory/selectors";
import PolyhouseActions from "@/redux/polyhouse/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { applyFieldErrorsToForm, hasFieldErrors } from "@/utilities/formUtils";
import { getBackDate, STANDARD_DATE_FORMAT } from "@/utilities/time";
import { errorToast } from "@/utilities/toast";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "../style.scss";
import { isConfigureForNursery } from "../util";
import { cloneDeep } from "lodash";
import { removeByActionType } from "@/redux/error/errorAction";

const selectError = makeSelectErrorModel();

export const fieldMap = {
  inventoryId: {
    field: "inventoryId",
  },
  qty: {
    field: "qty",
  },
  batchPrefix: {
    field: "batchPrefix",
  },
  unit: {
    field: "unit",
  },
};

const MEASUREMENT_UNIT_OPTION = [
  {
    label: "KG",
    value: "KG",
  },
  {
    label: "Piece",
    value: "PIECE",
  },
];

interface StartLifeCycleModalProps {
  startLifecycleStage: workflowStage;
}

const StartLifeCycleModal: React.FC<StartLifeCycleModalProps> = ({
  startLifecycleStage,
}) => {
  const [form] = useForm();
  const { lifeCycleId: workflowInstancesId, polyhouseId } = useParams();

  const dispatch = useAppDispatch();

  const [isQuantityDisabled, setIsQuantityDisabled] = useState(true);
  const [isTypeQuantityDisabled, setIsTypeQuantityDisabled] = useState(true);
  const [maxQuantity, setMaxQuantity] = useState<number>(0);
  const [unit, setUnit] = useState<string>("");
  const [nurseryQty, setNurseryQty] = useState<workflowStageNurseries[]>([]);
  const [zoneQty, setZoneQty] = useState<workflowStageZones[]>([]);
  const [nurseryTotalQty, setNurseryTotalQty] = useState(0);
  const [zoneTotalQty, setZoneTotalQty] = useState(0);
  const [cropQty, setCropQty] = useState(0);
  const [selectedCrop, setSelectedCrop] = useState<Inventory>();

  const [prevFarmId, setPrevFarmId] = useState(null);

  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );
  const isSelectedFarmIsOpen =
    selectedFarm && selectedFarm?.farmType === "OPEN";
  const selectedInventoryList = useAppSelector(
    InventorySelectors.SelectInventoryOptions
  );
  const categories = useAppSelector(InventorySelectors.selectSubCategories);

  const loadingStartLifeCycle = useAppSelector((state) =>
    requestingSelector(state, [PolyhouseActions.START_LIFECYCLE])
  );

  const loadingInventory = useAppSelector((state) =>
    requestingSelector(state, [
      InventoryActions.FETCH_INVENTORIES,
      InventoryActions.FETCH_SUBCATEGORIES,
    ])
  );

  const fieldsError = useAppSelector((state) =>
    PolyhouseSelectors.SelectFieldErrors(state, [
      PolyhouseActions.START_LIFECYCLE_FINISHED,
    ])
  );

  const error = useAppSelector((state) =>
    selectError(state, PolyhouseActions.START_LIFECYCLE_FINISHED)
  );

  const onFormValuesChange = (changedValues: any) => {
    if (changedValues.inventoryId) {
      setIsQuantityDisabled(false);

      const selectedCrop = selectedInventoryList.find(
        (item: any) => item.value === changedValues.inventoryId
      );

      setSelectedCrop(selectedCrop);
      setMaxQuantity(selectedCrop?.quantity || 0);
      setUnit(selectedCrop?.unit);
      form.setFieldValue("price", 0);
      form.setFieldValue("qty", 0);
      setCropQty(0);
    }
    if (changedValues.qty) {
      setCropQty(+changedValues.qty);
    }
  };

  const handleQtyChange = (e: any) => {
    const { value } = e.target;

    if (+value && selectedCrop?.cost) {
      const perQuantityPrice =
        selectedCrop?.cost / (selectedCrop?.used + selectedCrop?.quantity);

      form.setFieldValue("price", (+value * perQuantityPrice).toFixed(2));
    }

    if (+value === 0) {
      form.setFieldValue("price", 0);
    }

    setIsTypeQuantityDisabled(value ? false : true);
  };

  const onFinish = (values: StartLifeCyclePayload) => {
    const payload: StartLifeCyclePayload = { ...values };

    payload.qty = +payload.qty;
    payload.startDate = dayjs(payload.startDate).toISOString();

    if (
      !isSelectedFarmIsOpen &&
      isConfigureForNursery(startLifecycleStage.name)
    ) {
      if (nurseryTotalQty > cropQty) return;
      else if (nurseryQty.length === 1) {
        nurseryQty[0].qty = cropQty;
      } else if (nurseryTotalQty !== cropQty) {
        errorToast(
          getTranslation("lifecycle.assignRemainingQuantityToNursery")
        );
        return;
      }

      payload.nurseries = nurseryQty;
      payload.zones = [];
    } else {
      if (zoneTotalQty > cropQty) return;
      else if (zoneQty.length === 1) {
        zoneQty[0].qty = cropQty;
      } else if (zoneTotalQty !== cropQty) {
        errorToast(getTranslation("lifecycle.assignRemainingQuantityToZone"));
        return;
      }

      payload.zones = zoneQty;
      payload.nurseries = [];
    }

    payload.usedInventory = {
      qty: +values.qty,
      price: values.price ? +values.price : 0,
    };
    dispatch(
      PolyhouseActions.startLifeCycle({
        payload,
        workflowInstancesId,
        polyhouseId,
      })
    );
  };

  const handleNurseryInputChange = (
    value: string,
    index: number,
    nursery: workflowStageNurseries
  ) => {
    const updatedNurseryQty: workflowStageNurseries[] = [...nurseryQty];

    updatedNurseryQty[index] = { ...nursery, qty: +value };

    let totalNurseryQty = 0;

    updatedNurseryQty.forEach((nursery: workflowStageNurseries) => {
      if (nursery.qty) {
        totalNurseryQty = nursery.qty + totalNurseryQty;
      }
    });

    setNurseryTotalQty(totalNurseryQty);
    setNurseryQty(updatedNurseryQty);
  };

  const handleZoneInputChange = (
    value: string,
    index: number,
    zone: workflowStageZones
  ) => {
    const updatedZoneQty: workflowStageZones[] = [...zoneQty];

    updatedZoneQty[index] = { ...zone, qty: +value };

    let totalZoneQty = 0;

    updatedZoneQty.forEach((zone: workflowStageZones) => {
      if (zone.qty) {
        totalZoneQty = zone.qty + totalZoneQty;
      }
    });

    setZoneTotalQty(totalZoneQty);
    setZoneQty(updatedZoneQty);
  };

  useEffect(() => {
    if (
      (selectedFarmId && prevFarmId && prevFarmId !== selectedFarmId) ||
      (selectedFarmId && !prevFarmId && !selectedInventoryList.length)
    ) {
      dispatch(InventoryActions.fetchInventories());
    }

    setPrevFarmId(selectedFarmId);
  }, [selectedFarmId]);

  useEffect(() => {
    if (!categories.length) {
      dispatch(InventoryActions.fetchSubCategories());
    }
    return () => {
      dispatch(removeByActionType(PolyhouseActions.START_LIFECYCLE_FINISHED));
    };
  }, []);

  useEffect(() => {
    if (
      !isSelectedFarmIsOpen &&
      isConfigureForNursery(startLifecycleStage.name)
    ) {
      setNurseryQty(
        startLifecycleStage?.nurseries
          ? cloneDeep(startLifecycleStage?.nurseries)
          : []
      );
    } else {
      setZoneQty(
        startLifecycleStage?.zones ? cloneDeep(startLifecycleStage?.zones) : []
      );
    }
  }, [startLifecycleStage]);

  useEffect(() => {
    if (hasFieldErrors(fieldsError)) {
      applyFieldErrorsToForm(
        form,
        fieldMap,
        Object.keys(fieldMap),
        fieldsError
      );
    }
  }, [fieldsError]);

  return (
    <div>
      <FullAlertError error={error} />
      <Form
        form={form}
        onFinish={onFinish}
        layout="vertical"
        onValuesChange={onFormValuesChange}
      >
        <FormItem
          name="inventoryId"
          label={getTranslation("polyhouse.polyhouseDetails.lifecycle.crop")}
          rules={[
            {
              required: true,
              message: getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.pleaseSelectCrop"
              ),
            },
          ]}
        >
          <Select
            loading={loadingInventory}
            placeholder={getTranslation(
              "polyhouse.polyhouseDetails.lifecycle.selectCrop"
            )}
            options={selectedInventoryList}
            style={{ width: "100%" }}
            allowClear
            data-testid="crop-select"
            onChange={(value) => {
              if (!value) {
                form.setFieldValue("price", 0);
                form.setFieldValue("qty", 0);
              }
            }}
          />
        </FormItem>

        <Input
          label={getTranslation("global.quantity")}
          name="qty"
          testId="quantity-input"
          disabled={isQuantityDisabled}
          placeholder={getTranslation("global.quantityPlaceholder")}
          suffix={unit ? <span className="suffix">{unit}</span> : ""}
          onChange={handleQtyChange}
          type="number"
          rules={[
            {
              required: true,
              message: getTranslation("global.quantityErrorMsg"),
            },
            () => ({
              validator(_, value) {
                if (!value || value <= maxQuantity) {
                  return Promise.resolve();
                }
                return Promise.reject(
                  new Error(
                    `${getTranslation(
                      "polyhouse.polyhouseDetails.lifecycle.quantityErrorMsg"
                    )} ${maxQuantity}`
                  )
                );
              },
            }),
          ]}
        />

        <Input
          label={getTranslation(
            "polyhouse.polyhouseDetails.lifecycle.inventoryPrice"
          )}
          name="price"
          testId="price-input"
          placeholder={getTranslation(
            "polyhouse.polyhouseDetails.lifecycle.inventoryPricePlaceholder"
          )}
          type="number"
          suffix={<span className="suffix">{CURRENCY}</span>}
          rules={[
            {
              required: true,
              message: getTranslation("global.quantityErrorMsg"),
            },
            () => ({
              validator(_, value) {
                const quantity = value !== "" ? +value : 0;

                if (!value || quantity >= 0) {
                  return Promise.resolve();
                }
                return Promise.reject(
                  new Error(
                    getTranslation(
                      "polyhouse.polyhouseDetails.lifecycle.priceGreaterThanAndEqualToZeroErrorMsg"
                    )
                  )
                );
              },
            }),
          ]}
        />

        <Input
          label={getTranslation(
            "polyhouse.polyhouseDetails.lifecycle.batchPrefix"
          )}
          name="batchPrefix"
          placeholder={getTranslation(
            "polyhouse.polyhouseDetails.lifecycle.enterBatchPrefix"
          )}
          testId="batch-prefix-input"
          rules={[
            {
              required: true,
              message: getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.batchPrefixErrorMsg"
              ),
            },
          ]}
        />

        <FormItem
          name="unit"
          label={getTranslation(
            "polyhouse.polyhouseDetails.lifecycle.batchMesaurementUnit"
          )}
          rules={[
            {
              required: true,
              message: getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.batchMesaurementUnitErrorMsg"
              ),
            },
          ]}
        >
          <Select
            placeholder={getTranslation(
              "polyhouse.polyhouseDetails.lifecycle.selectBatchMesaurementUnit"
            )}
            options={MEASUREMENT_UNIT_OPTION}
            style={{ width: "100%" }}
            allowClear
            data-testId="batch-measurement-unit-select"
          />
        </FormItem>

        <FormItem
          label={getTranslation(
            "polyhouse.polyhouseDetails.lifecycle.lifeCycleStartDate"
          )}
          name="startDate"
          rules={[
            {
              required: true,
              message: getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.lifeCycleStartDateError"
              ),
            },
          ]}
        >
          <DatePicker
            placeholder={`${getTranslation("global.eg")}: 23-12-2024`}
            style={{ width: "100%", height: "45px" }}
            format={STANDARD_DATE_FORMAT}
            minDate={getBackDate(30)}
            maxDate={dayjs()}
          />
        </FormItem>

        {!isSelectedFarmIsOpen &&
        isConfigureForNursery(startLifecycleStage.name) ? (
          <div style={{ display: nurseryQty.length > 1 ? "block" : "none" }}>
            <p
              className="heading3"
              style={{ marginBottom: "10px", fontWeight: 600 }}
            >
              {getTranslation("global.nurseries")}
            </p>

            {nurseryQty?.map((nursery, index) => (
              <Input
                key={nursery.name}
                label={
                  `${index + 1}. ` +
                  nursery.name +
                  ` ( ${getTranslation("inventoryManagement.quantity")} )`
                }
                placeholder={getTranslation("global.quantityPlaceholder")}
                value={nursery?.qty ? nursery.qty : ""}
                type="number"
                onChange={(e) =>
                  handleNurseryInputChange(e.target.value, index, nursery)
                }
                disabled={isTypeQuantityDisabled}
              />
            ))}

            {nurseryTotalQty > cropQty && (
              <p className="error_text">
                {getTranslation("lifecycle.nurseryTotalQuantityError")}{" "}
                {cropQty}
              </p>
            )}
          </div>
        ) : (
          <>
            <p
              className="heading3"
              style={{ marginBottom: "10px", fontWeight: 600 }}
            >
              {getTranslation("global.zones")}
            </p>

            {zoneQty?.map((zone, index) => (
              <Input
                key={zone.name}
                label={
                  `${index + 1}. ` +
                  zone.name +
                  ` ( ${getTranslation("inventoryManagement.quantity")} )`
                }
                placeholder={getTranslation("global.quantityPlaceholder")}
                value={zone.qty ? zone.qty : ""}
                type="number"
                onChange={(e) =>
                  handleZoneInputChange(e.target.value, index, zone)
                }
                disabled={isTypeQuantityDisabled}
              />
            ))}

            {zoneTotalQty > cropQty && (
              <p className="error_text">
                {getTranslation("lifecycle.zoneTotalQuantityError")} {cropQty}
              </p>
            )}
          </>
        )}

        <Button
          label={getTranslation("global.start")}
          onClick={() => form.submit()}
          loading={loadingStartLifeCycle}
        />
      </Form>
    </div>
  );
};

export default StartLifeCycleModal;
