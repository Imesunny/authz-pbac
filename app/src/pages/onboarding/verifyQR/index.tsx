import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import PageLoading from "@/components/common/loading/PageLoading";
import { exceptions } from "@/config/consts";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import OnboardingActions from "@/redux/onboarding/action";
import { makeRequestingSelector } from "@/redux/requesting/requestingSelector";
import { Images } from "@/utilities/imagesPath";
import { getIsAuthenticated } from "@/utilities/localStorage";
import { useEffect } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";

const selectLoading = makeRequestingSelector();
const selectError = makeSelectErrorModel();

const VerifyQR = () => {
  const dispatch = useAppDispatch();
  const { bundleId } = useParams();

  const searchParamsString = window.location.search;
  const [searchParams] = useSearchParams();

  if (!getIsAuthenticated()) {
    return (
      <Navigate
        to={`${
          routePaths.login
        }${searchParamsString}&redirectTo=${routePaths.onboarding.replace(
          ":bundleId",
          bundleId as string
        )}`}
      />
    );
  }

  const error = useAppSelector((state) =>
    selectError(state, OnboardingActions.VERIFY_QR_FINISHED)
  );
  const loading = useAppSelector((state) =>
    selectLoading(state, [OnboardingActions.VERIFY_QR])
  );

  useEffect(() => {
    dispatch(
      OnboardingActions.verifyQR({
        hash: searchParams.get("hash"),
        bundleId: bundleId,
      })
    );
  }, []);

  return (
    <div
      style={{
        height: "60dvh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: "2rem",
      }}
    >
      {loading && (
        <>
          <PageLoading style={{ height: "auto" }} />
          <p style={{ fontSize: "25px", fontWeight: 600 }}>Verifying QR</p>
        </>
      )}
      {error && (
        <>
          {error.exception === exceptions.NotFoundException ||
          error.exception === exceptions.BadRequestException ? (
            <div className="support-container">
              <img src={Images.SUPPORT} alt="support" className="image" />
              <p className="connection-issue-text">Connection Issue Detected</p>
              <p className="issue-description">
                We are unable to proceed. Please contact our support team for
                assistance.
              </p>

              <div className="action-buttons">
                <Link to="tel:+919011014488">
                  <Button
                    type="default"
                    className="button"
                    label="Contact Us"
                  />
                </Link>
                <Link to="mailto:contact@growloc.com">
                  <Button type="default" className="button" label="Email Us" />
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <FullAlertError error={error} />
              <Button label="Back To Dashboard" />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default VerifyQR;
