import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { PageTransition } from "../components/layout/PageTransition";
import { authService } from "../services/authService";
import { restoreSession, setAuthToken } from "../redux/slices/authSlice";
import { getPostAuthRedirect } from "../lib/authRedirect";
import { getApiErrorMessage } from "../lib/errors";
import { showError, showSuccess } from "../redux/slices/uiSlice";
import type { AppDispatch } from "../redux/store";

export function GoogleCallback() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const ranRef = useRef(false);

  useEffect(() => {
    if (ranRef.current) return;
    ranRef.current = true;

    const code = searchParams.get("code");
    if (!code) {
      dispatch(showError("Google sign-in failed: missing authorization code."));
      navigate("/login", { replace: true });
      return;
    }

    (async () => {
      try {
        const result = await authService.exchangeGoogleCode(code);
        dispatch(setAuthToken(result.token));
        const restored = await dispatch(restoreSession()).unwrap();
        dispatch(showSuccess("Signed in with Google."));
        const target = restored?.user
          ? getPostAuthRedirect(restored.user)
          : "/";
        navigate(target, { replace: true });
      } catch (error) {
        dispatch(
          showError(getApiErrorMessage(error, "Google sign-in failed.")),
        );
        navigate("/login", { replace: true });
      }
    })();
  }, [dispatch, navigate, searchParams]);

  return (
    <PageTransition>
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center space-y-3">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="text-sm text-muted-foreground">
            Completing Google sign-in...
          </p>
        </div>
      </div>
    </PageTransition>
  );
}
