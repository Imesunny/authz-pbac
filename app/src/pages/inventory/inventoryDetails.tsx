import InventorySelectors from "@/redux/inventory/selectors";
import { getTranslation } from "@/translation/i18n";
import Fields from "@/utilities/fields/field";
import { Form, FormInstance } from "antd";
import EditableInventoryField from "./editableInventoryField";
import { useAppSelector } from "@/hooks/redux";
import { CURRENCY_SYMBOL } from "@/config/consts";
import { convertMilliSecondsToDate } from "@/utilities/time";
import { numberValidator } from "@/utilities/customValidators";

interface inventoryDetailsProps {
  form: FormInstance;
}

const InventoryDetails = ({ form }: inventoryDetailsProps) => {
  const selectedInventory = useAppSelector(
    InventorySelectors.selectSelectedInventory
  );

  return (
    <Form form={form}>
      <div className="user-details-sidebar" style={{ width: "100%" }}>
        <Fields
          info={[
            {
              label: getTranslation("global.description"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableInventoryField
                    fieldName="description"
                    value={selectedInventory?.description}
                    placeholder={getTranslation(
                      "global.descriptionPlaceholder"
                    )}
                    form={form}
                    udf={{
                      inputDataTestId: "description-input",
                      inventoryId: selectedInventory?.inventoryId,
                      initialValues: {
                        description: selectedInventory?.description,
                        provider: selectedInventory?.provider,
                        quantity: selectedInventory?.quantity,
                        wastage: selectedInventory?.wastage,
                        time: selectedInventory?.time,
                        cost: selectedInventory?.cost,
                      },
                    }}
                  >
                    {selectedInventory?.description ? (
                      selectedInventory?.description
                    ) : (
                      <span className="no-descriton" style={{ color: "grey" }}>
                        {getTranslation("global.noDescription")}
                      </span>
                    )}
                  </EditableInventoryField>
                </div>
              ),
            },
            {
              label: getTranslation("inventoryManagement.provider"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableInventoryField
                    fieldName="provider"
                    value={selectedInventory?.provider}
                    placeholder={getTranslation(
                      "inventoryManagement.providerPlaceholder"
                    )}
                    form={form}
                    udf={{
                      inputDataTestId: "provider-input",
                      inventoryId: selectedInventory?.inventoryId,
                      initialValues: {
                        description: selectedInventory?.description,
                        provider: selectedInventory?.provider,
                        quantity: selectedInventory?.quantity,
                        wastage: selectedInventory?.wastage,
                        cost: selectedInventory?.cost,
                        time: selectedInventory?.time,
                      },
                      rules: [
                        {
                          required: true,
                          message: getTranslation(
                            "inventoryManagement.providerError"
                          ),
                        },
                      ],
                    }}
                  >
                    {selectedInventory?.provider}
                  </EditableInventoryField>
                </div>
              ),
            },
            {
              label: getTranslation("inventoryManagement.quantity"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableInventoryField
                    fieldName="quantity"
                    value={selectedInventory?.quantity}
                    placeholder={getTranslation(
                      "inventoryManagement.quantityPlaceholder"
                    )}
                    form={form}
                    customValidator={numberValidator}
                    udf={{
                      inputDataTestId: "quantity-input",
                      inventoryId: selectedInventory?.inventoryId,
                      initialValues: {
                        description: selectedInventory?.description,
                        provider: selectedInventory?.provider,
                        quantity: selectedInventory?.quantity,
                        wastage: selectedInventory?.wastage,
                        cost: selectedInventory?.cost,
                        time: selectedInventory?.time,
                      },
                      rules: [
                        {
                          required: true,
                          message: getTranslation(
                            "inventoryManagement.quantityError"
                          ),
                        },
                      ],
                    }}
                    isParseField
                  >
                    {selectedInventory?.quantity}
                  </EditableInventoryField>
                </div>
              ),
            },
            {
              label: "Wastage",
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableInventoryField
                    fieldName="wastage"
                    value={selectedInventory?.wastage}
                    placeholder={getTranslation(
                      "inventoryManagement.wastagePlaceholder"
                    )}
                    form={form}
                    customValidator={numberValidator}
                    udf={{
                      inputDataTestId: "wastage-input",
                      inventoryId: selectedInventory?.inventoryId,
                      initialValues: {
                        description: selectedInventory?.description,
                        provider: selectedInventory?.provider,
                        quantity: selectedInventory?.quantity,
                        wastage: selectedInventory?.wastage,
                        cost: selectedInventory?.cost,
                        time: selectedInventory?.time,
                      },
                      rules: [
                        {
                          required: true,
                          message: getTranslation(
                            "inventoryManagement.wastageError"
                          ),
                        },
                      ],
                    }}
                    isParseField
                  >
                    {selectedInventory?.wastage}
                  </EditableInventoryField>
                </div>
              ),
            },
            {
              label: getTranslation("inventoryManagement.totalPurchaseCost"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableInventoryField
                    fieldName="cost"
                    value={selectedInventory?.cost}
                    placeholder={getTranslation("global.costPlaceholder")}
                    form={form}
                    customValidator={numberValidator}
                    udf={{
                      inputDataTestId: "cost-input",
                      inventoryId: selectedInventory?.inventoryId,
                      initialValues: {
                        description: selectedInventory?.description,
                        provider: selectedInventory?.provider,
                        quantity: selectedInventory?.quantity,
                        wastage: selectedInventory?.wastage,
                        cost: selectedInventory?.cost,
                        time: selectedInventory?.time,
                      },
                      rules: [
                        {
                          required: true,
                          message: getTranslation("global.costError"),
                        },
                      ],
                    }}
                    isParseField
                  >
                    {selectedInventory?.cost
                      ? CURRENCY_SYMBOL + " " + selectedInventory?.cost
                      : "-"}
                  </EditableInventoryField>
                </div>
              ),
            },
            {
              label: getTranslation("inventoryManagement.purchasingDate"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableInventoryField
                    fieldName="time"
                    value={selectedInventory?.time}
                    placeholder={getTranslation("global.costPlaceholder")}
                    form={form}
                    udf={{
                      inputDataTestId: "time-input",
                      inventoryId: selectedInventory?.inventoryId,
                      initialValues: {
                        description: selectedInventory?.description,
                        provider: selectedInventory?.provider,
                        quantity: selectedInventory?.quantity,
                        wastage: selectedInventory?.wastage,
                        cost: selectedInventory?.cost,
                        time: selectedInventory?.time,
                      },
                      rules: [
                        {
                          required: true,
                          message: getTranslation("global.timeError"),
                        },
                      ],
                    }}
                    type="date"
                  >
                    {selectedInventory?.time
                      ? convertMilliSecondsToDate(selectedInventory?.time)
                      : "-"}
                  </EditableInventoryField>
                </div>
              ),
            },
          ]}
        />
      </div>
    </Form>
  );
};

export default InventoryDetails;
