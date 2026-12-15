import { useEffect, useRef, useState } from "preact/hooks";
import { useFocusManager, useFocusTrap, useFocusable, useTvAction } from "@/sdk/tv-nav/hooks";
import {
  fetchDistricts,
  fetchProvinces,
  fetchSubdistricts,
  fetchVillages,
  searchWilayah,
} from "./api";
import {
  POPULAR_LOCATIONS,
  type BmkgLocationConfig,
  type WilayahNode,
} from "./types";

type DrillStep = "province" | "district" | "subdistrict" | "village";

function TvActionPill({
  id,
  row,
  col,
  label,
  primary,
  active,
  onSelect,
}: {
  id: string;
  row: number;
  col: number;
  label: string;
  primary?: boolean;
  active?: boolean;
  onSelect: () => void;
}) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const { focused, focusSelf } = useFocusable({
    id,
    groupId: "bmkg-settings",
    row,
    col,
    onSelect,
  });

  useEffect(() => {
    if (focused && ref.current) {
      ref.current.scrollIntoView({ block: "nearest" });
    }
  }, [focused]);

  return (
    <button
      ref={ref}
      type="button"
      data-focused={focused}
      onMouseEnter={focusSelf}
      onClick={onSelect}
      className={
        primary
          ? "th-btn-primary scroll-mt-4 scroll-mb-4 px-5 py-2.5 text-sm font-bold"
          : `th-pill scroll-mt-4 scroll-mb-4 px-4 py-2 text-sm font-semibold ${
              active ? "text-hearth-focus" : "text-hearth-text"
            }`
      }
    >
      {label}
    </button>
  );
}

function WilayahRowButton({
  id,
  row,
  col,
  title,
  subtitle,
  badge,
  onSelect,
}: {
  id: string;
  row: number;
  col: number;
  title: string;
  subtitle?: string;
  badge?: string;
  onSelect: () => void;
}) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const { focused, focusSelf } = useFocusable({
    id,
    groupId: "bmkg-settings",
    row,
    col,
    onSelect,
  });

  useEffect(() => {
    if (focused && ref.current) {
      ref.current.scrollIntoView({ block: "nearest" });
    }
  }, [focused]);

  return (
    <button
      ref={ref}
      type="button"
      data-focused={focused}
      onMouseEnter={focusSelf}
      onClick={onSelect}
      className="th-tile flex w-full scroll-mt-5 scroll-mb-5 items-center justify-between px-4 py-3 text-left"
    >
      <div className="min-w-0 pr-3">
        <div className="truncate text-sm font-bold text-hearth-text">{title}</div>
        {subtitle && <div className="truncate text-xs text-hearth-muted">{subtitle}</div>}
      </div>
      {badge && (
        <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-hearth-focus">
          {badge}
        </span>
      )}
    </button>
  );
}

export function LocationSettings({
  currentLocation,
  onSave,
  onCancel,
}: {
  currentLocation: BmkgLocationConfig | null;
  onSave: (loc: BmkgLocationConfig) => void;
  onCancel: () => void;
}) {
  useFocusTrap("bmkg-settings", true);
  const focusManager = useFocusManager();

  const [mode, setMode] = useState<"browse" | "search" | "presets">("browse");
  const [step, setStep] = useState<DrillStep>("province");
  const [selectedProv, setSelectedProv] = useState<WilayahNode | null>(null);
  const [selectedDist, setSelectedDist] = useState<WilayahNode | null>(null);
  const [selectedSub, setSelectedSub] = useState<WilayahNode | null>(null);

  const [items, setItems] = useState<WilayahNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<WilayahNode[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const searchInputFocus = useFocusable({
    id: "bmkg-search-input-wrap",
    groupId: "bmkg-settings",
    row: 1,
    col: 0,
    disabled: mode !== "search",
    onSelect: () => {
      inputRef.current?.focus();
    },
  });

  useTvAction((action) => {
    if (action === "BACK") {
      if (document.activeElement === inputRef.current) {
        inputRef.current?.blur();
        return true;
      }
      if (mode === "browse" && step !== "province") {
        if (step === "village") setStep("subdistrict");
        else if (step === "subdistrict") setStep("district");
        else if (step === "district") setStep("province");
        return true;
      }
      onCancel();
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (mode !== "browse") return;
    let alive = true;
    setLoading(true);
    setError(null);

    const req =
      step === "province"
        ? fetchProvinces(currentLocation?.apiBaseUrl)
        : step === "district" && selectedProv
          ? fetchDistricts(selectedProv.code, currentLocation?.apiBaseUrl)
          : step === "subdistrict" && selectedDist
            ? fetchSubdistricts(selectedDist.code, currentLocation?.apiBaseUrl)
            : step === "village" && selectedSub
              ? fetchVillages(selectedSub.code, currentLocation?.apiBaseUrl)
              : Promise.resolve([]);

    void req
      .then((list) => {
        if (!alive) return;
        setItems(list);
        setLoading(false);
      })
      .catch((err) => {
        if (!alive) return;
        setError(err instanceof Error ? err.message : "Gagal memuat daftar wilayah");
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [mode, step, selectedProv, selectedDist, selectedSub, currentLocation?.apiBaseUrl]);

  const runSearch = () => {
    const q = query.trim();
    if (q.length < 2) {
      setError("Masukkan minimal 2 karakter untuk mencari.");
      return;
    }
    inputRef.current?.blur();
    setLoading(true);
    setError(null);
    void searchWilayah(q, currentLocation?.apiBaseUrl)
      .then((res) => {
        const kecamatans = res.filter((n) => n.code.split(".").length === 3);
        setSearchResults(kecamatans.length > 0 ? kecamatans : res);
        setLoading(false);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Pencarian wilayah gagal");
        setLoading(false);
      });
  };

  const handleBrowseSelect = (node: WilayahNode) => {
    if (step === "province") {
      setSelectedProv(node);
      setSelectedDist(null);
      setSelectedSub(null);
      setStep("district");
      return;
    }
    if (step === "district") {
      setSelectedDist(node);
      setSelectedSub(null);
      setStep("subdistrict");
      return;
    }
    if (step === "subdistrict") {
      setSelectedSub(node);
      setStep("village");
      return;
    }
    if (step === "village" && selectedSub) {
      onSave({
        adm4Code: node.code,
        village: node.name,
        subdistrict: selectedSub.name,
        district: selectedDist?.name || "",
        province: selectedProv?.name || "",
        apiBaseUrl: currentLocation?.apiBaseUrl,
      });
    }
  };

  const handleSearchSelect = (node: WilayahNode) => {
    const parts = node.code.split(".");
    if (parts.length === 4) {
      const pathParts = (node.fullPath || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      onSave({
        adm4Code: node.code,
        village: node.village || node.name,
        subdistrict: node.subdistrict || pathParts[1] || node.name,
        district: node.district || pathParts[2] || "",
        province: node.province || pathParts[3] || "",
        apiBaseUrl: currentLocation?.apiBaseUrl,
      });
      return;
    }
    const pathParts = (node.fullPath || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setMode("browse");
    if (parts.length === 1) {
      setSelectedProv(node);
      setSelectedDist(null);
      setSelectedSub(null);
      setStep("district");
    } else if (parts.length === 2) {
      setSelectedProv(
        node.province || pathParts[1]
          ? { code: parts[0], name: node.province || pathParts[1] }
          : null
      );
      setSelectedDist(node);
      setSelectedSub(null);
      setStep("subdistrict");
    } else if (parts.length === 3) {
      setSelectedProv(
        node.province || pathParts[2]
          ? { code: parts[0], name: node.province || pathParts[2] }
          : null
      );
      setSelectedDist(
        node.district || pathParts[1]
          ? { code: `${parts[0]}.${parts[1]}`, name: node.district || pathParts[1] }
          : null
      );
      setSelectedSub(node);
      setStep("village");
    }
  };

  const stepLabel =
    step === "province"
      ? "1. Pilih Provinsi"
      : step === "district"
        ? `2. Pilih Kab/Kota · ${selectedProv?.name ?? ""}`
        : step === "subdistrict"
          ? `3. Pilih Kecamatan · ${selectedDist?.name ?? ""}`
          : `4. Pilih Kelurahan/Desa · ${selectedSub?.name ?? ""}`;

  return (
    <div className="flex h-full w-full flex-col space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-hearth-text">
            Pengaturan Lokasi BMKG
          </h2>
          <p className="text-sm text-hearth-muted">
            {currentLocation
              ? `Aktif: ${currentLocation.village}, ${currentLocation.subdistrict}, ${currentLocation.district} (${currentLocation.adm4Code})`
              : "Pilih kelurahan/desa (ADM4) untuk prakiraan cuaca & peringatan dini."}
          </p>
        </div>
        <TvActionPill
          id="bmkg-set-back"
          row={0}
          col={3}
          label="← Kembali"
          primary
          onSelect={onCancel}
        />
      </div>

      {/* Mode tabs */}
      <div className="flex items-center space-x-3">
        <TvActionPill
          id="bmkg-mode-browse"
          row={0}
          col={0}
          label="Pilih Wilayah (D-Pad)"
          active={mode === "browse"}
          onSelect={() => setMode("browse")}
        />
        <TvActionPill
          id="bmkg-mode-search"
          row={0}
          col={1}
          label="Cari Nama Daerah"
          active={mode === "search"}
          onSelect={() => setMode("search")}
        />
        <TvActionPill
          id="bmkg-mode-presets"
          row={0}
          col={2}
          label="Kota Populer"
          active={mode === "presets"}
          onSelect={() => setMode("presets")}
        />
      </div>

      {mode === "browse" && (
        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/25 px-4 py-2.5">
          <div className="text-sm font-bold text-hearth-focus">{stepLabel}</div>
          {step !== "province" && (
            <TvActionPill
              id="bmkg-step-up"
              row={1}
              col={0}
              label="↑ Naik Tingkat"
              onSelect={() => {
                if (step === "village") setStep("subdistrict");
                else if (step === "subdistrict") setStep("district");
                else setStep("province");
              }}
            />
          )}
        </div>
      )}

      {mode === "search" && (
        <div className="flex items-center space-x-3">
          <div
            data-focused={searchInputFocus.focused}
            onMouseEnter={searchInputFocus.focusSelf}
            onClick={() => {
              searchInputFocus.focusSelf();
              inputRef.current?.focus();
            }}
            className="th-tile flex flex-1 items-center px-4 py-1"
          >
            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={searchInputFocus.focusSelf}
              onInput={(e) => setQuery((e.currentTarget as HTMLInputElement).value)}
              onKeyDown={(e) => {
                const el = e.currentTarget as HTMLInputElement;
                if (e.key === "Enter") {
                  e.preventDefault();
                  e.stopPropagation();
                  runSearch();
                  return;
                }
                if (
                  e.key === "ArrowRight" &&
                  el.selectionStart === el.value.length &&
                  el.selectionEnd === el.value.length
                ) {
                  e.preventDefault();
                  e.stopPropagation();
                  el.blur();
                  focusManager.focus("bmkg-search-submit");
                  return;
                }
                if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                  el.blur();
                }
              }}
              placeholder="Ketik nama kecamatan (mis. Tuban, Wonokromo, Wiradesa)..."
              className="w-full bg-transparent py-2 text-sm font-medium text-hearth-text placeholder-hearth-muted focus:outline-none"
            />
          </div>
          <TvActionPill
            id="bmkg-search-submit"
            row={1}
            col={1}
            label="Cari"
            primary
            onSelect={runSearch}
          />
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-amber-400/35 bg-amber-950/50 px-4 py-3 text-sm font-semibold text-amber-200">
          {error}
        </div>
      )}

      {/* Scrollable Selection Grid */}
      <div className="-mx-4 flex-1 overflow-y-auto px-4 py-3">
        {loading ? (
          <div className="flex h-40 items-center justify-center text-sm font-semibold text-hearth-muted">
            Memuat data wilayah BMKG...
          </div>
        ) : mode === "presets" ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {POPULAR_LOCATIONS.map((loc, idx) => (
              <WilayahRowButton
                key={loc.adm4Code}
                id={`bmkg-preset-${loc.adm4Code}`}
                row={2 + Math.floor(idx / 2)}
                col={idx % 2}
                title={`${loc.village}, ${loc.subdistrict}`}
                subtitle={`${loc.district} · ${loc.province}`}
                badge={loc.adm4Code}
                onSelect={() =>
                  onSave({ ...loc, apiBaseUrl: currentLocation?.apiBaseUrl })
                }
              />
            ))}
          </div>
        ) : mode === "search" ? (
          searchResults.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-black/20 p-6 text-center text-sm text-hearth-muted">
              Ketik nama kelurahan/kecamatan lalu tekan <strong className="text-hearth-focus">Enter</strong> atau <strong className="text-hearth-focus">Cari</strong>.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {searchResults.map((node, idx) => {
                const isAdm4 = node.code.split(".").length === 4;
                return (
                  <WilayahRowButton
                    key={`${node.code}-${idx}`}
                    id={`bmkg-sres-${idx}`}
                    row={2 + Math.floor(idx / 2)}
                    col={idx % 2}
                    title={node.name}
                    subtitle={node.fullPath || node.code}
                    badge={isAdm4 ? "Kel/Desa" : node.code.split(".").length === 3 ? "Kecamatan →" : "Buka →"}
                    onSelect={() => handleSearchSelect(node)}
                  />
                );
              })}
            </div>
          )
        ) : (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {items.map((node, idx) => (
              <WilayahRowButton
                key={node.code}
                id={`bmkg-wil-${step}-${node.code}`}
                row={2 + Math.floor(idx / 3)}
                col={idx % 3}
                title={node.name}
                subtitle={node.code}
                badge={step === "village" ? "Pilih" : "→"}
                onSelect={() => handleBrowseSelect(node)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
