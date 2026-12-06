import * as Haptics from "expo-haptics";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert } from "react-native";

import { useI18n } from "@/i18n";
import { cantonKey, isCantonCode } from "@/lib/cantons";
import { isApiError } from "@/services/api-error";
import { dossierService } from "@/services/dossier-service";
import { useSession } from "@/state/session";
import type { Checklist, DossierStatus, MessageSummary } from "@/types/api";
import { useAsyncAction } from "@/viewmodels/use-async-action";

/**
 * Home tab: greeting, dossier status, documents still to send, latest advisor
 * message, and the "hand over to your advisor" action.
 *
 * Data: GET /api/me (from the session), GET /api/me/checklist and
 * GET /api/me/messages/summary. Reloaded every time the tab comes into focus.
 */
export function useHomeViewModel() {
  const { t, language } = useI18n();
  const { me, refreshMe } = useSession();

  const [checklist, setChecklist] = useState<Checklist | null>(null);
  const [summary, setSummary] = useState<MessageSummary | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submitAction = useAsyncAction(dossierService.submit);

  const load = useCallback(async () => {
    const [checklistResult, summaryResult] = await Promise.allSettled([
      dossierService.getChecklist(language),
      dossierService.getMessageSummary(),
    ]);

    if (checklistResult.status === "fulfilled") {
      setChecklist(checklistResult.value);
      setLoadError(false);
    } else if (
      !(
        isApiError(checklistResult.reason) &&
        checklistResult.reason.status === 401
      )
    ) {
      setLoadError(true); // 401 is handled globally (back to login).
    }

    // The summary endpoint may not be deployed yet: no data is a valid state.
    setSummary(
      summaryResult.status === "fulfilled" ? summaryResult.value : null,
    );
  }, [language]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const refresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([load(), refreshMe().catch(() => undefined)]);
    } finally {
      setRefreshing(false);
    }
  };

  // Derived ------------------------------------------------------------------

  const dossier = me?.dossier ?? null;
  const status: DossierStatus = dossier?.status ?? "draft";
  const year = me?.taxYear ?? new Date().getFullYear();
  const counts = checklist?.counts ?? null;
  const advisorRealName = me?.advisor?.name ?? null;
  /** For sentences: "Submit to Perica" / "Submit to your advisor". */
  const advisorName = advisorRealName ?? t("home.advisorFallback");

  const subtitle = (() => {
    switch (status) {
      case "completed":
        return t("home.done");
      case "submitted":
      case "in_progress":
        return t("home.withAdvisor", { name: advisorName });
      case "cancelled":
        return "";
      default:
        return counts && counts.total > 0 && counts.todo === 0
          ? t("home.allIn")
          : t("home.nearlyThere");
    }
  })();

  const cantonCode = dossier?.cantonCode;
  const cantonName = isCantonCode(cantonCode)
    ? t(cantonKey(cantonCode))
    : (cantonCode ?? "");
  const canSubmit =
    status === "draft" && !!counts && counts.total > 0 && counts.todo === 0;

  // Submit ---------------------------------------------------------------------

  const sendDossier = async () => {
    setSubmitError(null);
    const result = await submitAction.run();
    if (result.ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const error = result.error;
      if (isApiError(error) && error.status === 401) return;
      // 409: documents still missing, or already sent (the refresh below shows which).
      setSubmitError(
        isApiError(error) && error.status === 409
          ? t("handover.missing")
          : t("common.error"),
      );
    }
    await Promise.all([refreshMe().catch(() => undefined), load()]);
  };

  const submit = () => {
    if (!canSubmit || submitAction.pending) return;
    Alert.alert(
      t("handover.confirmTitle", { name: advisorName }),
      t("handover.confirmBody", { name: advisorName, year }),
      [
        { text: t("common.cancel"), style: "cancel" },
        { text: t("handover.confirmSend"), onPress: sendDossier },
      ],
    );
  };

  return {
    loading: checklist === null && !loadError,
    loadError: loadError && checklist === null,
    retry: load,
    refreshing,
    refresh,

    header: {
      firstName: me?.self?.firstName ?? me?.user.name ?? "",
      subtitle,
      hasNotifications: (summary?.unread ?? 0) > 0,
    },

    dossierCard: {
      year,
      cantonName,
      status,
      /** null while loading */
      todo: counts?.todo ?? null,
    },

    advisorCard: {
      title: advisorRealName ?? t("advisorCard.role"),
      quietName: advisorName,
      latest: summary?.latest ?? null,
      unread: summary?.unread ?? 0,
    },

    handover: {
      status,
      year,
      received: counts?.received ?? 0,
      total: counts?.total ?? 0,
      advisorName,
      submittedAt: dossier?.submittedAt ?? null,
      canSubmit,
      submitting: submitAction.pending,
      submitError,
      submit,
    },
  };
}
