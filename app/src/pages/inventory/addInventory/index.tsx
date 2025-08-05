import Button from "@/components/common/button";
import DatePicker from "@/components/common/DatePicker";
import FullAlertError from "@/components/common/error/FullAlertError";
import Form, { useForm } from "@/components/common/form";
import Input from "@/components/common/input";
import Select from "@/components/ui/select";
import { CURRENCY } from "@/config/consts";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { removeByActionType } from "@/redux/error/errorAction";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmSelectors from "@/redux/farm/farmSelectors";
import InventoryActions from "@/redux/inventory/actions";
import InventorySelectors from "@/redux/inventory/selectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { FIELD_LEVEL_EXCEPTION } from "@/utilities/errorExceptions";
import { applyErrorsToFields } from "@/utilities/formUtils";
import { convertDayJsDateToMilliSeconds } from "@/utilities/time";
import { Form as AntdForm, Flex, InputNumber } from "antd";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AddProductButton from "./addProductButton";
import Card from "@/components/ui/card";

dayjs.extend(customParseFormat);

const selectError = makeSelectErrorModel();

const AddInventory = () => {
  const dispatch = useAppDispatch();
  const [form] = useForm();
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [bannerError, setBannerError] = useState(null);

  const loading = useAppSelector((state) =>
    requestingSelector(state, [InventoryActions.CREATE_INVENTORY])
  );
  const createInventoryError = useAppSelector((state) =>
    selectError(state, [InventoryActions.CREATE_INVENTORY_FINISHED])
  );
  const fetchCategoryError = useAppSelector((state) =>
    selectError(state, [InventoryActions.FETCH_SUBCATEGORIES_FINISHED])
  );
  const categories = useAppSelector((state) =>
    InventorySelectors.selectSubCategories(state)
  );

  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const navigate = useNavigate();
  const onCancel = () => {
    if (createInventoryError)
      dispatch(removeByActionType(InventoryActions.CREATE_INVENTORY_FINISHED));
    navigate(routePaths.inventory);
  };

  const onCategoryChange = (value: any) => {
    const selectedCategory = categories.find(
      (category: any) => category.subCategoryId === value
    );
    if (selectedCategory) {
      setSelectedCategory(selectedCategory);
    }
    form.setFieldsValue({ productId: undefined });
    setSelectedProduct(null);
  };

  const onProductChange = (value: any) => {
    form.setFieldsValue({ productId: value });
    selectedCategory?.products.forEach((product: any) => {
      if (product.id === value) {
        setSelectedProduct(product);
      }
    });
  };

  const categoryOptions = categories.map((category: any) => ({
    label: category.name,
    value: category.subCategoryId,
  }));

  const products = selectedCategory?.products.map((product: any) => ({
    label: product.name,
    value: product.id,
  }));

  const onFinish = (values: any) => {
    values.time = convertDayJsDateToMilliSeconds(values.time);
    values.farmId = currentFarmId;
    dispatch(InventoryActions.createInventory(values));
  };

  useEffect(() => {
    if (!categories.length) {
      dispatch(InventoryActions.fetchSubCategories());
    }
  }, []);

  useEffect(() => {
    if (
      createInventoryError &&
      createInventoryError.exception === FIELD_LEVEL_EXCEPTION
    )
      applyErrorsToFields(form, createInventoryError.errors);
    else setBannerError(createInventoryError);
  }, [createInventoryError]);

  return (
    <div>
      <Card title={getTranslation("inventoryManagement.addInventory")}>
        {bannerError && <FullAlertError error={createInventoryError} />}
        {fetchCategoryError && <FullAlertError error={fetchCategoryError} />}
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          style={{ width: "100%" }}
        >
          <div className="inventory-container inventory-form-container">
            <AntdForm.Item
              label={getTranslation("global.category")}
              name="category"
              rules={[
                {
                  required: true,
                  message: getTranslation("global.categoryError"),
                },
              ]}
            >
              <Select
                data-testid="category-select"
                options={categoryOptions}
                placeholder={getTranslation("global.categorySelectPlaceholder")}
                onChange={onCategoryChange}
              />
            </AntdForm.Item>

            <div
              style={{ display: "flex", gap: "10px", alignItems: "flex-end" }}
            >
              <AntdForm.Item
                style={{ width: "100%" }}
                label={getTranslation("inventoryManagement.product")}
                name="productId"
                rules={[
                  {
                    required: true,
                    message: getTranslation("inventoryManagement.productError"),
                  },
                ]}
              >
                <Select
                  style={{ scrollBehavior: "auto" }}
                  showSearch
                  data-testid="product-select"
                  placeholder={getTranslation(
                    "inventoryManagement.selectProductPlaceholder"
                  )}
                  options={products}
                  onChange={onProductChange}
                  value={form.getFieldValue("productId")}
                  filterOption={(input, option) =>
                    ((option?.label as string) ?? "")
                      .toLowerCase()
                      .includes(input.toLowerCase())
                  }
                />
              </AntdForm.Item>

              <div
                style={{
                  maxWidth: "160px",
                  width: "100%",
                  paddingBottom: "5px",
                }}
              >
                <AddProductButton />
              </div>
            </div>
            <AntdForm.Item
              label={getTranslation("global.description")}
              name="description"
            >
              <Input
                placeholder={getTranslation("global.descriptionPlaceholder")}
              />
            </AntdForm.Item>

            <AntdForm.Item
              label={getTranslation("inventoryManagement.provider")}
              name="provider"
              rules={[
                {
                  required: true,
                  message: getTranslation("inventoryManagement.providerError"),
                },
              ]}
            >
              <Input
                placeholder={getTranslation(
                  "inventoryManagement.providerPlaceholder"
                )}
              />
            </AntdForm.Item>

            <AntdForm.Item
              label={getTranslation("inventoryManagement.quantity")}
              name="quantity"
              rules={[
                {
                  required: true,
                  message: getTranslation("inventoryManagement.quantityError"),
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
                          "inventoryManagement.quantityGreaterOrEqualOneErrorMsg"
                        )
                      )
                    );
                  },
                }),
              ]}
            >
              <InputNumber
                style={{ width: "100%" }}
                placeholder={getTranslation(
                  "inventoryManagement.quantityPlaceholder"
                )}
                type="number"
                suffix={
                  <span
                    style={{
                      marginRight: "30px",
                      borderLeft: "1px solid #d9d9d9",
                      paddingLeft: "10px",
                    }}
                  >
                    {selectedProduct?.unit ? selectedProduct.unit : "Unit"}
                  </span>
                }
              />
            </AntdForm.Item>
            {/* 
            <AntdForm.Item
              label={getTranslation("inventoryManagement.minQuantity")}
              name="minQuantity"
              rules={[
                () => ({
                  validator(_, value) {
                    const quantity = value !== "" ? +value : 0;

                    if (!value || quantity >= 0) {
                      return Promise.resolve();
                    }
                    return Promise.reject(
                      new Error(
                        getTranslation(
                          "inventoryManagement.quantityGreaterOrEqualOneErrorMsg"
                        )
                      )
                    );
                  },
                }),
              ]}
            >
              <InputNumber
                type="number"
                placeholder={getTranslation(
                  "inventoryManagement.minQuantityPlaceholder"
                )}
              />
            </AntdForm.Item> */}

            <AntdForm.Item
              label={getTranslation("inventoryManagement.totalPurchaseCost")}
              name="cost"
              rules={[
                {
                  required: true,
                  message: getTranslation(
                    "inventoryManagement.totalPurchaseCostError"
                  ),
                },
                () => ({
                  validator(_, value) {
                    const quantity = value !== "" ? +value : 0;

                    if (!value || quantity >= 0) {
                      return Promise.resolve();
                    }
                    return Promise.reject(
                      new Error(
                        getTranslation("global.costGreaterOrEqualOneErrorMsg")
                      )
                    );
                  },
                }),
              ]}
            >
              <InputNumber
                style={{ width: "100%" }}
                placeholder={getTranslation("global.costPlaceholder")}
                type="number"
                suffix={
                  <span
                    style={{
                      marginRight: "30px",
                      borderLeft: "1px solid #d9d9d9",
                      paddingLeft: "10px",
                    }}
                  >
                    {CURRENCY}
                  </span>
                }
              />
            </AntdForm.Item>

            <AntdForm.Item
              label={getTranslation("inventoryManagement.purchasingDate")}
              name="time"
              rules={[
                {
                  required: true,
                  message: getTranslation(
                    "inventoryManagement.purchasingDateError"
                  ),
                },
              ]}
            >
              <DatePicker placeholder="e.g: 2024-08-08" />
            </AntdForm.Item>
          </div>
        </Form>
      </Card>
      <Flex gap={20} justify="flex-end" style={{ marginTop: "20px" }}>
        <Button
          label={getTranslation("global.cancel")}
          type="default"
          style={{ width: "20%", minWidth: "100px" }}
          onClick={onCancel}
        />
        <Button
          loading={loading}
          label={getTranslation("global.add")}
          type="primary"
          htmlType="submit"
          onClick={() => form.submit()}
          style={{ width: "20%" }}
        />
      </Flex>
    </div>
  );
};

export default AddInventory;
