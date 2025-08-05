import Form from "@/components/common/form";
import CustomerSelectors from "@/redux/customer/selectors";
import { getTranslation } from "@/translation/i18n";
import Fields from "@/utilities/fields/field";
import { emailValidator, REGEX } from "@/utilities/regex";
import { FormInstance } from "antd";
import { useSelector } from "react-redux";
import EditableCustomerField from "./editableCustomerField";

interface CustomerDetailsProps {
  form: FormInstance;
}

const CustomerDetails = ({ form }: CustomerDetailsProps) => {
  const selectedCustomer = useSelector(
    CustomerSelectors.SelectSelectedCustomer
  );

  return (
    <Form form={form} onValuesChange={() => {}}>
      <div className="user-details-sidebar" style={{ width: "100%" }}>
        <Fields
          info={[
            {
              label: getTranslation("customer.companyName"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableCustomerField
                    fieldName="name"
                    value={selectedCustomer?.name}
                    placeholder={getTranslation(
                      "customer.companyNamePlaceholder"
                    )}
                    form={form}
                    udf={{
                      inputDataTestId: "firstName-input",
                      id: selectedCustomer?.id,
                      initialValues: {
                        name: selectedCustomer?.name,
                      },
                      rules: [
                        {
                          required: true,
                          message: getTranslation("customer.companyNameError"),
                        },
                      ],
                    }}
                  >
                    {selectedCustomer?.name || "-"}
                  </EditableCustomerField>
                </div>
              ),
            },
            {
              label: getTranslation("customer.contactName"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableCustomerField
                    fieldName="ownerName"
                    value={selectedCustomer?.ownerName}
                    placeholder={getTranslation(
                      "customer.contactNamePlaceholder"
                    )}
                    form={form}
                    udf={{
                      inputDataTestId: "firstName-input",
                      id: selectedCustomer?.id,
                      initialValues: {
                        ownerName: selectedCustomer?.ownerName,
                      },
                      rules: [
                        {
                          required: true,
                          message: getTranslation("customer.contactNameError"),
                        },
                      ],
                    }}
                  >
                    {selectedCustomer?.ownerName || "-"}
                  </EditableCustomerField>
                </div>
              ),
            },
            {
              label: getTranslation("global.phoneNumber"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableCustomerField
                    fieldName="phoneNumber"
                    value={selectedCustomer?.phoneNumber}
                    placeholder={getTranslation("global.phoneNumber")}
                    form={form}
                    type="int"
                    udf={{
                      inputDataTestId: "firstName-input",
                      id: selectedCustomer?.id,
                      initialValues: {
                        phoneNumber: selectedCustomer?.phoneNumber,
                      },
                      rules: [
                        {
                          required: true,
                          message: getTranslation("global.phoneNumberErrMsg"),
                        },
                        () => ({
                          validator(_: string, value: number) {
                            if (!value || value.toString().length === 10) {
                              return Promise.resolve();
                            }
                            return Promise.reject(
                              new Error(
                                getTranslation("global.phoneNumberValidErrMsg")
                              )
                            );
                          },
                        }),
                      ],
                    }}
                  >
                    {selectedCustomer?.phoneNumber || "-"}
                  </EditableCustomerField>
                </div>
              ),
            },
            {
              label: getTranslation("global.email"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableCustomerField
                    fieldName="email"
                    value={selectedCustomer?.email}
                    placeholder={getTranslation("global.emailPlaceholder")}
                    form={form}
                    type="int"
                    udf={{
                      inputDataTestId: "firstName-input",
                      id: selectedCustomer?.id,
                      initialValues: {
                        email: selectedCustomer?.email,
                      },
                      rules: [
                        {
                          validate: emailValidator,
                        },
                      ],
                    }}
                  >
                    {selectedCustomer?.email || "-"}
                  </EditableCustomerField>
                </div>
              ),
            },
            {
              label: getTranslation("global.gstNumber"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableCustomerField
                    fieldName="gst"
                    value={selectedCustomer?.legal?.gst}
                    placeholder={getTranslation("global.gstNumber")}
                    form={form}
                    udf={{
                      inputDataTestId: "firstName-input",
                      id: selectedCustomer?.id,
                      initialValues: {
                        gst: selectedCustomer?.legal?.gst,
                      },
                      rules: [
                        {
                          required: true,
                          message: getTranslation("global.gstNumberError"),
                        },
                        {
                          pattern: REGEX.GST_NUMBER_VALIDATION,
                          message: getTranslation(
                            "global.gstNumberInvalidError"
                          ),
                        },
                      ],
                    }}
                  >
                    {selectedCustomer?.legal?.gst || "-"}
                  </EditableCustomerField>
                </div>
              ),
            },
            {
              label: getTranslation("global.fssai"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableCustomerField
                    fieldName="fssai"
                    value={selectedCustomer?.legal?.fssai}
                    placeholder={getTranslation("global.fssaiPlaceholder")}
                    form={form}
                    udf={{
                      id: selectedCustomer?.id,
                      initialValues: {
                        fssai: selectedCustomer?.legal?.fssai,
                      },
                    }}
                  >
                    {selectedCustomer?.legal?.fssai || "-"}
                  </EditableCustomerField>
                </div>
              ),
            },
            {
              label: getTranslation("global.panNumber"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableCustomerField
                    fieldName="pan"
                    value={selectedCustomer?.legal?.pan}
                    placeholder={getTranslation("global.enterPanNumber")}
                    form={form}
                    udf={{
                      id: selectedCustomer?.id,
                      initialValues: {
                        pan: selectedCustomer?.legal?.pan,
                      },
                      rules: [
                        {
                          pattern: REGEX.PAN_NUMBER_VALIDATION,
                          message: getTranslation("global.panNumberError"),
                        },
                      ],
                    }}
                  >
                    {selectedCustomer?.legal?.pan || "-"}
                  </EditableCustomerField>
                </div>
              ),
            },
            {
              label: getTranslation("global.tanNumber"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableCustomerField
                    fieldName="tan"
                    value={selectedCustomer?.legal?.tan}
                    placeholder={getTranslation("global.enterTanNumber")}
                    form={form}
                    udf={{
                      id: selectedCustomer?.id,
                      initialValues: {
                        tan: selectedCustomer?.legal?.tan,
                      },
                    }}
                  >
                    {selectedCustomer?.legal?.tan || "-"}
                  </EditableCustomerField>
                </div>
              ),
            },
            {
              label: getTranslation("global.bankName"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableCustomerField
                    fieldName="bankName"
                    value={selectedCustomer?.bankDetail?.bankName}
                    placeholder={getTranslation("global.bankNamePlaceholder")}
                    form={form}
                    udf={{
                      id: selectedCustomer?.id,
                      initialValues: {
                        bankName: selectedCustomer?.bankDetail?.bankName,
                      },
                    }}
                  >
                    {selectedCustomer?.bankDetail?.bankName || "-"}
                  </EditableCustomerField>
                </div>
              ),
            },
            {
              label: getTranslation("global.accountNo"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableCustomerField
                    fieldName="accountNo"
                    value={selectedCustomer?.bankDetail?.accountNo}
                    placeholder={getTranslation("global.accountNoPlaceholder")}
                    form={form}
                    udf={{
                      id: selectedCustomer?.id,
                      initialValues: {
                        accountNo: selectedCustomer?.bankDetail?.accountNo,
                      },
                    }}
                  >
                    {selectedCustomer?.bankDetail?.accountNo || "-"}
                  </EditableCustomerField>
                </div>
              ),
            },
            {
              label: getTranslation("global.ifscCode"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableCustomerField
                    fieldName="ifscCode"
                    value={selectedCustomer?.bankDetail?.ifscCode}
                    placeholder={getTranslation("global.ifscCodePlaceholder")}
                    form={form}
                    udf={{
                      id: selectedCustomer?.id,
                      initialValues: {
                        ifscCode: selectedCustomer?.bankDetail?.ifscCode,
                      },
                    }}
                  >
                    {selectedCustomer?.bankDetail?.ifscCode || "-"}
                  </EditableCustomerField>
                </div>
              ),
            },
            {
              label: getTranslation("global.branch"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableCustomerField
                    fieldName="branch"
                    value={selectedCustomer?.bankDetail?.branch}
                    placeholder={getTranslation("global.enterBranch")}
                    form={form}
                    udf={{
                      id: selectedCustomer?.id,
                      initialValues: {
                        branch: selectedCustomer?.bankDetail?.branch,
                      },
                    }}
                  >
                    {selectedCustomer?.bankDetail?.branch || "-"}
                  </EditableCustomerField>
                </div>
              ),
            },
          ]}
        />
      </div>
    </Form>
  );
};

export default CustomerDetails;
