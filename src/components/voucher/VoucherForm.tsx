"use client";

import { useEffect, useState } from "react";
import ComponentCard from "../common/ComponentCard.tsx";
import Label from "../form/Label.tsx";
import Input from "../form/input/InputField.tsx";
import Select from "../form/Select.tsx";
import Form from "../form/Form.tsx";
import Button from "../ui/button/Button.tsx";
import DatePicker from "../form/date-picker.tsx";
import type {
  VoucherDTO,
  DiscountType,
  VoucherScope,
} from "../../types/voucher.ts";

type Props = {
  initial?: VoucherDTO | null;
  onSubmit: (payload: VoucherDTO) => Promise<void> | void;
  onCancel?: () => void;
  submitting?: boolean;
};

export default function VoucherForm({
  initial,
  onSubmit,
  onCancel,
  submitting,
}: Props) {
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");

  const [discountType, setDiscountType] = useState<DiscountType>("percentage");
  const [discountValueInput, setDiscountValueInput] = useState("");

  const [minPurchaseInput, setMinPurchaseInput] = useState("");
  const [maxUsagePerUserInput, setMaxUsagePerUserInput] = useState("");

  const [scope, setScope] = useState<VoucherScope>("store");
  const [scopeRef, setScopeRef] = useState("");

  const [expiresAt, setExpiresAt] = useState<string>("");

  const [isReferral, setIsReferral] = useState(false);
  const [referralRewardReferrerInput, setReferralRewardReferrerInput] =
    useState("");
  const [referralRewardRefereeInput, setReferralRewardRefereeInput] =
    useState("");

  useEffect(() => {
    if (!initial) {
      setCode("");
      setDescription("");
      setDiscountType("percentage");
      setDiscountValueInput("");
      setMinPurchaseInput("");
      setMaxUsagePerUserInput("");
      setScope("store");
      setScopeRef("");
      setExpiresAt("");
      setIsReferral(false);
      setReferralRewardReferrerInput("");
      setReferralRewardRefereeInput("");
      return;
    }

    setCode(initial.code ?? "");
    setDescription(initial.description ?? "");
    setDiscountType((initial.discountType as DiscountType) || "percentage");
    setDiscountValueInput(
      initial.discountValue != null ? String(initial.discountValue) : ""
    );
    setMinPurchaseInput(
      initial.minPurchase != null ? String(initial.minPurchase) : ""
    );
    setMaxUsagePerUserInput(
      initial.maxUsagePerUser != null ? String(initial.maxUsagePerUser) : ""
    );
    setScope(initial.scope ?? "store");
    setScopeRef(initial.scopeRef ?? "");
    setExpiresAt(initial.expiresAt ?? "");
    setIsReferral(initial.isReferral ?? false);
    setReferralRewardReferrerInput(
      initial.referralRewardReferrer != null
        ? String(initial.referralRewardReferrer)
        : ""
    );
    setReferralRewardRefereeInput(
      initial.referralRewardReferee != null
        ? String(initial.referralRewardReferee)
        : ""
    );
  }, [initial]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload: VoucherDTO = {
      _id: initial?._id,
      code: code.trim(),
      description: description.trim() || undefined,
      discountType,
      discountValue: discountValueInput
        ? Number(discountValueInput)
        : undefined,
      minPurchase: minPurchaseInput ? Number(minPurchaseInput) : undefined,
      maxUsagePerUser: maxUsagePerUserInput
        ? Number(maxUsagePerUserInput)
        : undefined,
      scope,
      scopeRef: scopeRef.trim(),
      expiresAt, // can be "" → AdminVouchersPage strips it before sending to BE
      isReferral,
      referralRewardReferrer: referralRewardReferrerInput
        ? Number(referralRewardReferrerInput)
        : undefined,
      referralRewardReferee: referralRewardRefereeInput
        ? Number(referralRewardRefereeInput)
        : undefined,
    };

    await onSubmit(payload);
  };

  return (
    <ComponentCard title={initial?._id ? "Edit Voucher" : "Create Voucher"}>
      <Form onSubmit={handleSubmit}>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="col-span-full">
            <h4 className="pb-4 text-base font-medium text-gray-800 border-b border-gray-200 dark:border-gray-800 dark:text-white/90">
              Voucher Details
            </h4>
          </div>

          <div>
            <Label htmlFor="voucher-code">Code</Label>
            <Input
              id="voucher-code"
              type="text"
              placeholder="E.g. RELOVE10"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="voucher-description">Description</Label>
            <Input
              id="voucher-description"
              type="text"
              placeholder="Short description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="discountType">Discount Type</Label>
            <Select
              key={discountType} // force remount when editing different voucher
              options={[
                { value: "percentage", label: "Percentage (%)" },
                { value: "fixed", label: "Fixed amount" },
              ]}
              defaultValue={discountType}
              onChange={(val) => setDiscountType(val as DiscountType)}
              className="bg-gray-50 dark:bg-gray-800"
            />
          </div>

          <div>
            <Label htmlFor="discountValue">
              Discount Value
              {discountType === "percentage" ? " (%)" : " (amount)"}
            </Label>
            <Input
              id="discountValue"
              type="number"
              min={0}
              step="0.01"
              placeholder={discountType === "percentage" ? "10" : "5000"}
              value={discountValueInput}
              onChange={(e) => setDiscountValueInput(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="minPurchase">Minimum Purchase (optional)</Label>
            <Input
              id="minPurchase"
              type="number"
              min={0}
              step="0.01"
              placeholder="0"
              value={minPurchaseInput}
              onChange={(e) => setMinPurchaseInput(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="maxUsage">
              Max usage per user (optional, e.g. 1)
            </Label>
            <Input
              id="maxUsage"
              type="number"
              min={0}
              step="1"
              placeholder="1"
              value={maxUsagePerUserInput}
              onChange={(e) => setMaxUsagePerUserInput(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="scope">Scope</Label>
            <Select
              key={scope} // same trick for scope
              options={[
                { value: "store", label: "Store" },
                { value: "category", label: "Category" },
                { value: "brand", label: "Brand" },
              ]}
              defaultValue={scope}
              onChange={(val) => setScope(val as VoucherScope)}
              className="bg-gray-50 dark:bg-gray-800"
            />
          </div>

          <div className="col-span-2">
            <Label htmlFor="scopeRef">
              Scope Reference (scopeRef)
              <span className="ml-1 text-xs text-gray-400 dark:text-gray-500">
                (ID for the selected scope, e.g. Mongo ObjectId)
              </span>
            </Label>
            <Input
              id="scopeRef"
              type="text"
              placeholder="e.g. 656f0f7cf1b2c3d4e5f67890"
              value={scopeRef}
              onChange={(e) => setScopeRef(e.target.value)}
              required
            />
          </div>

          <div className="col-span-2">
            <DatePicker
              id="expiresAt"
              label="Expires At (optional)"
              placeholder="Select expiry date"
              onChange={(_, currentDateString) => {
                setExpiresAt(currentDateString ?? "");
              }}
            />
            {initial?.expiresAt && (
              <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                Current expiry: {new Date(initial.expiresAt).toLocaleString()}
              </p>
            )}
          </div>

          {/* Referral settings */}
          <div className="col-span-full pt-2 border-t border-gray-200 dark:border-gray-800">
            <h4 className="text-sm font-medium text-gray-800 dark:text-white/90">
              Referral Settings
            </h4>
          </div>

          <div className="col-span-2 flex items-center gap-2">
            <input
              id="isReferral"
              type="checkbox"
              className="h-4 w-4"
              checked={isReferral}
              onChange={(e) => setIsReferral(e.target.checked)}
            />
            <Label htmlFor="isReferral" className="!mb-0">
              Is referral voucher?
            </Label>
          </div>

          {isReferral && (
            <>
              <div>
                <Label htmlFor="referralRewardReferrer">
                  Reward for Referrer
                </Label>
                <Input
                  id="referralRewardReferrer"
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="Amount for referrer"
                  value={referralRewardReferrerInput}
                  onChange={(e) =>
                    setReferralRewardReferrerInput(e.target.value)
                  }
                />
              </div>

              <div>
                <Label htmlFor="referralRewardReferee">
                  Reward for Referee
                </Label>
                <Input
                  id="referralRewardReferee"
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="Amount for referee"
                  value={referralRewardRefereeInput}
                  onChange={(e) =>
                    setReferralRewardRefereeInput(e.target.value)
                  }
                />
              </div>
            </>
          )}

          <div className="flex gap-3 col-span-full">
            <Button size="sm" disabled={submitting}>
              {submitting
                ? initial?._id
                  ? "Saving..."
                  : "Creating..."
                : initial?._id
                ? "Save Changes"
                : "Create Voucher"}
            </Button>
            {onCancel && (
              <Button
                size="sm"
                variant="outline"
                onClick={onCancel}
                disabled={submitting}
              >
                Cancel
              </Button>
            )}
          </div>
        </div>
      </Form>
    </ComponentCard>
  );
}
