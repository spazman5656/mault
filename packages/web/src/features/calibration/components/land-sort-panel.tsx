import { useState } from "react";
import { useTranslation } from "react-i18next";
import { computeBinCount } from "@magic-vault/shared";
import { SettingsSection } from "@/components/settings-section";
import { Button } from "@/components/ui/button";
import { useModuleCount } from "@/features/calibration/api/use-module-count";
import { useScannedCards } from "@/features/scanner/api/use-scanned-cards";
import {
  BASIC_LAND_NAMES,
  LAND_MAX_QUANTITY,
  validateLandPlan,
  type LandPlanError,
} from "@/features/scanner/lib/land-routing";

interface LandRow {
  enabled: boolean;
  quantity: string;
  bin: number;
}

const selectClass = "rounded-md border bg-background px-2 py-1 text-sm";

export function LandSortPanel({ disabled }: { disabled: boolean }) {
  const { t } = useTranslation("calibration");
  const { landOverride, setLandOverride, pause, resume, hasResumeHook } =
    useScannedCards();
  const binCount = computeBinCount(useModuleCount());
  const bins = Array.from({ length: binCount }, (_, i) => i + 1);
  const [rows, setRows] = useState<Record<string, LandRow>>(() =>
    Object.fromEntries(
      BASIC_LAND_NAMES.map((name, i) => [
        name,
        { enabled: false, quantity: "10", bin: Math.min(i + 1, binCount) },
      ]),
    ),
  );
  const [wasteBin, setWasteBin] = useState(binCount);
  const [error, setError] = useState<LandPlanError | "scanPageClosed" | null>(
    null,
  );

  const update = (name: string, patch: Partial<LandRow>) =>
    setRows((prev) => ({ ...prev, [name]: { ...prev[name], ...patch } }));

  const execute = () => {
    if (!hasResumeHook()) {
      setError("scanPageClosed");
      return;
    }
    const plan = {
      wasteBin,
      lands: BASIC_LAND_NAMES.filter((n) => rows[n].enabled).map((name) => ({
        name,
        bin: rows[name].bin,
        remaining: Math.min(
          LAND_MAX_QUANTITY,
          Math.floor(Number(rows[name].quantity)) || 0,
        ),
      })),
    };
    const problem = validateLandPlan(plan);
    setError(problem);
    if (!problem) {
      setLandOverride(plan);
      resume();
    }
  };

  const stop = () => {
    pause();
    setLandOverride(null);
  };

  const armed = landOverride !== null;

  return (
    <SettingsSection heading={t("serviceMacros.landSort.label")}>
      <p className="mb-3 text-sm text-foreground/70">
        {t("serviceMacros.landSort.help")}
      </p>
      <div className="flex flex-col gap-2">
        {BASIC_LAND_NAMES.map((name) => (
          <div key={name} className="flex flex-wrap items-center gap-3">
            <label className="flex w-28 items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={rows[name].enabled}
                disabled={armed}
                onChange={(e) => update(name, { enabled: e.target.checked })}
              />
              {name}
            </label>
            <input
              type="number"
              min={1}
              max={LAND_MAX_QUANTITY}
              value={rows[name].quantity}
              disabled={armed || !rows[name].enabled}
              aria-label={t("serviceMacros.landSort.quantity")}
              className={`w-20 ${selectClass}`}
              onChange={(e) => update(name, { quantity: e.target.value })}
            />
            <select
              value={rows[name].bin}
              disabled={armed || !rows[name].enabled}
              aria-label={t("serviceMacros.landSort.bin")}
              className={selectClass}
              onChange={(e) => update(name, { bin: Number(e.target.value) })}
            >
              {bins.map((b) => (
                <option key={b} value={b}>
                  {t("serviceMacros.landSort.bin")} {b}
                </option>
              ))}
            </select>
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-3">
          <span className="w-28 text-sm">
            {t("serviceMacros.landSort.wasteBin")}
          </span>
          <select
            value={wasteBin}
            disabled={armed}
            aria-label={t("serviceMacros.landSort.wasteBin")}
            className={selectClass}
            onChange={(e) => setWasteBin(Number(e.target.value))}
          >
            {bins.map((b) => (
              <option key={b} value={b}>
                {t("serviceMacros.landSort.bin")} {b}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            disabled={disabled || armed}
            onClick={execute}
          >
            {t("serviceMacros.landSort.execute")}
          </Button>
          <Button variant="outline" disabled={!armed} onClick={stop}>
            {t("serviceMacros.landSort.stop")}
          </Button>
          {armed && (
            <span className="text-sm font-medium">
              {t("serviceMacros.landSort.armed")}
            </span>
          )}
        </div>
        {error && (
          <p className="text-sm text-destructive">
            {t(`serviceMacros.landSort.error.${error}`)}
          </p>
        )}
        {landOverride && (
          <ul className="text-sm text-foreground/70">
            {landOverride.lands.map((l) => (
              <li key={l.name}>
                {t("serviceMacros.landSort.remaining", {
                  name: l.name,
                  remaining: l.remaining,
                  bin: l.bin,
                })}
              </li>
            ))}
            <li>
              {t("serviceMacros.landSort.waste", { bin: landOverride.wasteBin })}
            </li>
          </ul>
        )}
      </div>
    </SettingsSection>
  );
}
