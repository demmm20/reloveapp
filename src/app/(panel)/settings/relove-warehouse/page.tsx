"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import TextArea from "@/components/form/input/TextArea";
import {
  platformSettingsService,
  type WarehouseAddress,
} from "@/service/platformSettingsService";

const EMPTY: WarehouseAddress = {
  recipientName: "",
  phoneNumber: "",
  fullAddress: "",
  province: "",
  city: "",
  district: "",
  subDistrict: "",
  postalCode: "",
  addressDetail: "",
  locationCode: "",
};

export default function ReloveWarehousePage() {
  const qc = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin", "platform-settings"],
    queryFn: () => platformSettingsService.get(),
  });

  const [form, setForm] = useState<WarehouseAddress>(EMPTY);
  const [saved, setSaved] = useState(false);
  const [deadlineDays, setDeadlineDays] = useState<string>("3");
  const [deadlineSaved, setDeadlineSaved] = useState(false);

  useEffect(() => {
    if (data?.reloveWarehouseAddress) {
      setForm({ ...EMPTY, ...data.reloveWarehouseAddress });
    }
    if (typeof data?.reloveShippingDeadlineDays === "number") {
      setDeadlineDays(String(data.reloveShippingDeadlineDays));
    }
  }, [data]);

  const update = useMutation({
    mutationFn: (payload: WarehouseAddress) =>
      platformSettingsService.updateReloveWarehouseAddress(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "platform-settings"] });
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    },
  });

  const updateDeadline = useMutation({
    mutationFn: (days: number) =>
      platformSettingsService.updateReloveShippingDeadlineDays(days),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "platform-settings"] });
      setDeadlineSaved(true);
      window.setTimeout(() => setDeadlineSaved(false), 2500);
    },
  });

  const deadlineNum = Number(deadlineDays);
  const deadlineValid =
    Number.isInteger(deadlineNum) && deadlineNum >= 1 && deadlineNum <= 30;

  const set = (k: keyof WarehouseAddress) => (v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const requiredOk =
    form.recipientName.trim() &&
    form.phoneNumber.trim() &&
    form.fullAddress.trim();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requiredOk) return;
    update.mutate(form);
  };

  const submitDeadline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deadlineValid) return;
    updateDeadline.mutate(deadlineNum);
  };

  return (
    <div className="space-y-6">
    <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-white/[0.05] dark:bg-white/[0.03]">
      <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        Alamat Gudang Relove
      </h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Digunakan sebagai tujuan pengiriman barang return ketika admin
        memutuskan barang harus dikirim ke Relove (alur seller-no-response).
      </p>

      {isLoading && (
        <p className="mt-6 text-sm text-gray-500">Memuat…</p>
      )}
      {isError && (
        <p className="mt-6 text-sm text-error-500">
          Gagal memuat settings. Coba refresh halaman.
        </p>
      )}

      {!isLoading && !isError && (
        <form className="mt-6 grid gap-4 md:grid-cols-2" onSubmit={submit}>
          <div>
            <Label>
              Nama penerima <span className="text-error-500">*</span>
            </Label>
            <Input
              value={form.recipientName}
              onChange={(e) => set("recipientName")(e.target.value)}
              placeholder="Mis. Tim Operasional Relove"
            />
          </div>
          <div>
            <Label>
              Nomor telepon <span className="text-error-500">*</span>
            </Label>
            <Input
              value={form.phoneNumber}
              onChange={(e) => set("phoneNumber")(e.target.value)}
              placeholder="08xxxxxxxxxx"
            />
          </div>

          <div className="md:col-span-2">
            <Label>
              Alamat lengkap <span className="text-error-500">*</span>
            </Label>
            <TextArea
              rows={3}
              value={form.fullAddress}
              onChange={set("fullAddress")}
              placeholder="Jalan, nomor, RT/RW, dst."
            />
          </div>

          <div>
            <Label>Provinsi</Label>
            <Input
              value={form.province ?? ""}
              onChange={(e) => set("province")(e.target.value)}
            />
          </div>
          <div>
            <Label>Kota / Kabupaten</Label>
            <Input
              value={form.city ?? ""}
              onChange={(e) => set("city")(e.target.value)}
            />
          </div>
          <div>
            <Label>Kecamatan</Label>
            <Input
              value={form.district ?? ""}
              onChange={(e) => set("district")(e.target.value)}
            />
          </div>
          <div>
            <Label>Kelurahan</Label>
            <Input
              value={form.subDistrict ?? ""}
              onChange={(e) => set("subDistrict")(e.target.value)}
            />
          </div>
          <div>
            <Label>Kode pos</Label>
            <Input
              value={form.postalCode ?? ""}
              onChange={(e) => set("postalCode")(e.target.value)}
            />
          </div>
          <div>
            <Label>JNE locationCode</Label>
            <Input
              value={form.locationCode ?? ""}
              onChange={(e) => set("locationCode")(e.target.value)}
              placeholder="Untuk kalkulasi ongkir JNE"
            />
          </div>

          <div className="md:col-span-2">
            <Label>Detail alamat (opsional)</Label>
            <TextArea
              rows={2}
              value={form.addressDetail ?? ""}
              onChange={set("addressDetail")}
              placeholder="Patokan, lantai, dsb."
            />
          </div>

          <div className="md:col-span-2 mt-2 flex items-center gap-3">
            <Button
              disabled={!requiredOk || update.isPending}
            >
              {update.isPending ? "Menyimpan…" : "Simpan"}
            </Button>
            {saved && (
              <span className="text-sm text-success-600">Tersimpan.</span>
            )}
            {update.isError && (
              <span className="text-sm text-error-500">
                Gagal menyimpan. Coba lagi.
              </span>
            )}
          </div>
        </form>
      )}
    </div>

    <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-white/[0.05] dark:bg-white/[0.03]">
      <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        Deadline Pengiriman ke Relove
      </h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Berapa hari buyer punya waktu untuk mengirim barang ke gudang Relove
        setelah admin memilih opsi SHIP_TO_RELOVE. Jika lewat, admin harus
        memutuskan apakah refund tetap diberikan ke buyer.
      </p>

      {!isLoading && !isError && (
        <form className="mt-6 flex items-end gap-3" onSubmit={submitDeadline}>
          <div className="w-32">
            <Label>Hari (1–30)</Label>
            <Input
              type="number"
              min="1"
              max="30"
              value={deadlineDays}
              onChange={(e) => setDeadlineDays(e.target.value)}
            />
          </div>
          <Button
            disabled={!deadlineValid || updateDeadline.isPending}
          >
            {updateDeadline.isPending ? "Menyimpan…" : "Simpan"}
          </Button>
          {deadlineSaved && (
            <span className="text-sm text-success-600">Tersimpan.</span>
          )}
          {updateDeadline.isError && (
            <span className="text-sm text-error-500">
              Gagal menyimpan. Coba lagi.
            </span>
          )}
        </form>
      )}
    </div>
    </div>
  );
}
