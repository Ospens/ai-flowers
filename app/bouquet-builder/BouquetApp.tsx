"use client";

import { lazy, Suspense, useMemo, useState } from "react";
import {
  presetCatalog,
  sliceCatalog,
  speciesById,
} from "./catalog";
import {
  createPlacements,
  formatComposition,
  scaleItemsForSize,
} from "./placement";
import type {
  BouquetItem,
  BouquetPreset,
  BouquetSize,
} from "./types";

const BouquetCanvas = lazy(() =>
  import("./BouquetScene").then((module) => ({
    default: module.BouquetCanvas,
  })),
);

const sizeLabels: Record<BouquetSize, string> = {
  S: "Камерный",
  M: "Средний",
  L: "Пышный",
};

type PreviewFlower = {
  angle: number;
  length: number;
  scale: number;
  tone: number;
  kind: "rose" | "hydrangea" | "filler" | "greenery";
};

const basePreviewFlowers: PreviewFlower[] = [
  { angle: -34, length: 128, scale: 0.68, tone: 3, kind: "filler" },
  { angle: -27, length: 146, scale: 0.82, tone: 0, kind: "rose" },
  { angle: -20, length: 157, scale: 0.78, tone: 2, kind: "greenery" },
  { angle: -13, length: 166, scale: 0.92, tone: 1, kind: "rose" },
  { angle: -6, length: 173, scale: 0.94, tone: 0, kind: "hydrangea" },
  { angle: 0, length: 178, scale: 1.04, tone: 1, kind: "rose" },
  { angle: 6, length: 173, scale: 0.94, tone: 0, kind: "hydrangea" },
  { angle: 13, length: 166, scale: 0.92, tone: 1, kind: "rose" },
  { angle: 20, length: 157, scale: 0.78, tone: 2, kind: "greenery" },
  { angle: 27, length: 146, scale: 0.82, tone: 0, kind: "rose" },
  { angle: 34, length: 128, scale: 0.68, tone: 3, kind: "filler" },
];

function getPreviewFlowers(index: number): PreviewFlower[] {
  return basePreviewFlowers.map((flower) => {
    if (index === 1) {
      return {
        ...flower,
        angle: flower.angle * 1.16,
        length: flower.length + (Math.abs(flower.angle) < 10 ? 12 : 2),
        scale: flower.scale * 0.88,
      };
    }
    if (index === 2) {
      return {
        ...flower,
        angle: flower.angle * 0.84,
        length: flower.length - 3,
        scale: flower.scale * 1.1,
      };
    }
    if (index === 3) {
      return {
        ...flower,
        angle: flower.angle * 0.9,
        length: flower.length + (34 - Math.abs(flower.angle)) * 0.45,
        scale: flower.scale * 0.76,
        kind:
          flower.kind === "rose" || flower.kind === "hydrangea"
            ? "filler"
            : flower.kind,
      };
    }
    if (index === 4) {
      return {
        ...flower,
        angle: flower.angle * 1.06 + 7,
        length: flower.length + flower.angle * 0.32,
        scale: flower.scale * 0.94,
      };
    }
    if (index === 5) {
      return {
        ...flower,
        angle: flower.angle * 0.72,
        length: flower.length - 5,
        scale: flower.scale * 1.02,
        tone: 0,
        kind: "rose",
      };
    }
    return flower;
  });
}

function FloralPreview({
  className,
  index,
}: {
  className: string;
  index: number;
}) {
  const flowers = getPreviewFlowers(index);

  return (
    <div className={`floral-preview ${className}`} aria-hidden="true">
      <span className="preview-bouquet-shadow" />
      {flowers.map((flower, flowerIndex) => (
        <span
          key={`${flower.angle}-${flowerIndex}`}
          className={`preview-flower preview-kind-${flower.kind} bloom-${flower.tone}`}
          style={
            {
              "--stem-angle": `${flower.angle}deg`,
              "--stem-length": `${flower.length}px`,
              "--flower-scale": flower.scale,
              "--preview-layer": 20 - Math.round(Math.abs(flower.angle)),
            } as React.CSSProperties
          }
        >
          <span className="preview-leaf preview-leaf-left" />
          <span className="preview-leaf preview-leaf-right" />
          <span className="preview-bloom" />
        </span>
      ))}
      <span className="preview-wrap">
        <span className="preview-wrap-fold" />
        <span className="preview-ribbon" />
      </span>
    </div>
  );
}

function Gallery({
  onSelect,
}: {
  onSelect: (preset: BouquetPreset) => void;
}) {
  return (
    <main className="gallery-shell">
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Букет, на главную">
          букет
        </a>
        <span className="header-note">3D-конструктор</span>
      </header>

      <section className="gallery-hero" id="top">
        <div className="eyebrow">
          <span />
          Соберите свой
        </div>
        <h1>
          Букет, который
          <br />
          можно <em>увидеть</em>
        </h1>
        <p>
          Выберите характер композиции, настройте растения и рассмотрите
          результат со всех сторон.
        </p>
        <div className="hero-meta">
          <span>01</span>
          <span className="meta-line" />
          <span>Выберите основу</span>
        </div>
      </section>

      <section className="preset-grid" aria-label="Композиции">
        {presetCatalog.map((preset, index) => (
          <article className="preset-card" key={preset.id}>
            <div className="preset-number">0{index + 1}</div>
            <FloralPreview className={preset.previewClass} index={index} />
            <div className="preset-copy">
              <h2>{preset.label}</h2>
              <p>{preset.description}</p>
              <button
                type="button"
                className="configure-button"
                onClick={() => onSelect(preset)}
              >
                Настроить
                <span aria-hidden="true">↗</span>
              </button>
            </div>
          </article>
        ))}
      </section>

      <footer className="gallery-footer">
        <span>Без регистрации</span>
        <span>12 видов растений в полном каталоге</span>
        <span>Состав можно скопировать</span>
      </footer>
    </main>
  );
}

function QuantityControl({
  label,
  value,
  onChange,
  canAdd,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  canAdd: boolean;
}) {
  return (
    <div className="quantity-control" aria-label={`Количество: ${label}`}>
      <button
        type="button"
        onClick={() => onChange(Math.max(0, value - 1))}
        disabled={value === 0}
        aria-label={`Уменьшить количество: ${label}`}
      >
        −
      </button>
      <output aria-live="polite">{value}</output>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={!canAdd}
        aria-label={`Увеличить количество: ${label}`}
      >
        +
      </button>
    </div>
  );
}

function Editor({
  initialPreset,
  onBack,
}: {
  initialPreset: BouquetPreset;
  onBack: () => void;
}) {
  const [preset] = useState(initialPreset);
  const [size, setSize] = useState<BouquetSize>("M");
  const [items, setItems] = useState<BouquetItem[]>(() =>
    initialPreset.defaultItems.map((item) => ({ ...item })),
  );
  const [showWarning, setShowWarning] = useState(false);
  const [warningHasShown, setWarningHasShown] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");

  const total = items.reduce((sum, item) => sum + item.quantity, 0);
  const placements = useMemo(
    () => createPlacements(preset, items, size),
    [items, preset, size],
  );
  const activeItems = items.filter((item) => item.quantity > 0);
  const summary = useMemo(() => formatComposition(items), [items]);

  const markChanged = () => {
    if (!warningHasShown) {
      setShowWarning(true);
      setWarningHasShown(true);
    }
    setCopyStatus("");
  };

  const updateItem = (
    speciesId: string,
    update: (item: BouquetItem) => BouquetItem,
  ) => {
    setItems((current) =>
      current.map((item) => (item.speciesId === speciesId ? update(item) : item)),
    );
    markChanged();
  };

  const changeSize = (next: BouquetSize) => {
    if (next === size) return;
    setItems((current) => scaleItemsForSize(current, next));
    setSize(next);
    markChanged();
  };

  const reset = () => {
    setItems(preset.defaultItems.map((item) => ({ ...item })));
    setSize("M");
    setCopyStatus("");
  };

  const copySummary = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summary);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = summary;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand("copy");
        textarea.remove();
        if (!copied) throw new Error("copy failed");
      }
      setCopyStatus("Состав скопирован");
    } catch {
      setCopyStatus("Не удалось скопировать. Выделите текст списка вручную.");
    }
  };

  return (
    <main className="editor-shell">
      <section className="scene-panel">
        <header className="editor-header">
          <button
            type="button"
            className="back-button"
            onClick={onBack}
            aria-label="Вернуться к композициям"
          >
            ←
          </button>
          <a className="wordmark wordmark-light" href="#editor-top">
            букет
          </a>
          <span className="slice-badge">технический срез · 4 растения</span>
        </header>

        <div className="scene-heading" id="editor-top">
          <div>
            <span className="scene-kicker">Композиция</span>
            <h1>{preset.label}</h1>
          </div>
          <span className="stem-count">{total} стеблей</span>
        </div>

        <div className="canvas-wrap">
          <Suspense
            fallback={
              <div className="scene-loading" role="status">
                <span aria-hidden="true" />
                <p>Подготавливаем 3D-букет…</p>
              </div>
            }
          >
            <BouquetCanvas
              placements={placements}
              wrapping={preset.wrapping}
            />
          </Suspense>
          <div className="gesture-hint" aria-hidden="true">
            <span>↻</span>
            Вращайте одним пальцем · масштабируйте двумя
          </div>
        </div>
      </section>

      <aside className="controls-panel" aria-label="Настройки букета">
        <div className="panel-grip" aria-hidden="true" />
        <section className="control-section size-section">
          <div className="section-heading">
            <span className="section-index">01</span>
            <div>
              <h2>Размер букета</h2>
              <p>Меняет визуальную массу, сохраняя пропорции</p>
            </div>
          </div>
          <div className="size-control">
            {(["S", "M", "L"] as BouquetSize[]).map((option) => (
              <button
                type="button"
                key={option}
                className={size === option ? "selected" : ""}
                aria-pressed={size === option}
                onClick={() => changeSize(option)}
              >
                <strong>{option}</strong>
                <span>{sizeLabels[option]}</span>
              </button>
            ))}
          </div>
        </section>

        {showWarning && (
          <div className="composition-warning" role="status">
            <span aria-hidden="true">i</span>
            <p>
              Визуализация — ориентир. Фактический вид зависит от сорта,
              раскрытия цветов и работы флориста.
            </p>
            <button
              type="button"
              onClick={() => setShowWarning(false)}
              aria-label="Закрыть подсказку"
            >
              ×
            </button>
          </div>
        )}

        <section className="control-section">
          <div className="section-heading">
            <span className="section-index">02</span>
            <div>
              <h2>Растения</h2>
              <p>Первая итерация процедурного набора</p>
            </div>
          </div>

          <div className="flower-list">
            {sliceCatalog.map((species) => {
              const item = items.find(
                (entry) => entry.speciesId === species.id,
              ) ?? {
                speciesId: species.id,
                colorId: species.palette[0].id,
                quantity: 0,
              };
              const selectedColor =
                species.palette.find((entry) => entry.id === item.colorId) ??
                species.palette[0];

              return (
                <article className="flower-row" key={species.id}>
                  <span
                    className="flower-swatch"
                    style={{ background: selectedColor.color }}
                    aria-hidden="true"
                  />
                  <div className="flower-main">
                    <h3>{species.label}</h3>
                    <label>
                      <span className="sr-only">
                        Оттенок растения: {species.label}
                      </span>
                      <select
                        value={item.colorId}
                        onChange={(event) =>
                          updateItem(species.id, (current) => ({
                            ...current,
                            colorId: event.target.value,
                          }))
                        }
                      >
                        {species.palette.map((shade) => (
                          <option key={shade.id} value={shade.id}>
                            {shade.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <QuantityControl
                    label={species.label}
                    value={item.quantity}
                    canAdd={total < 60}
                    onChange={(quantity) =>
                      updateItem(species.id, (current) => ({
                        ...current,
                        quantity,
                      }))
                    }
                  />
                </article>
              );
            })}
          </div>
          {total >= 60 && (
            <p className="limit-note">Достигнут технический предел — 60 растений.</p>
          )}
        </section>

        <section className="control-section summary-section">
          <div className="section-heading">
            <span className="section-index">03</span>
            <div>
              <h2>Состав для флориста</h2>
              <p>{activeItems.length} позиции в текущем букете</p>
            </div>
          </div>

          {activeItems.length === 0 ? (
            <div className="empty-summary">
              <span aria-hidden="true">＋</span>
              <p>Добавьте хотя бы одно растение</p>
            </div>
          ) : (
            <div className="summary-list" aria-label="Состав букета">
              {activeItems.map((item) => {
                const species = speciesById[item.speciesId];
                const shade = species.palette.find(
                  (entry) => entry.id === item.colorId,
                );
                return (
                  <div key={item.speciesId}>
                    <span>
                      {species.label}, {shade?.label}
                    </span>
                    <strong>{item.quantity}</strong>
                  </div>
                );
              })}
            </div>
          )}

          <div className="summary-actions">
            <button
              type="button"
              className="copy-button"
              onClick={copySummary}
              disabled={activeItems.length === 0}
            >
              Скопировать список
              <span aria-hidden="true">⧉</span>
            </button>
            <button type="button" className="reset-button" onClick={reset}>
              Вернуть исходную композицию
            </button>
          </div>
          {copyStatus && (
            <p className="copy-status" role="status">
              {copyStatus}
            </p>
          )}
        </section>
      </aside>
    </main>
  );
}

export function BouquetApp() {
  const [preset, setPreset] = useState<BouquetPreset | null>(null);

  return preset ? (
    <Editor initialPreset={preset} onBack={() => setPreset(null)} />
  ) : (
    <Gallery onSelect={setPreset} />
  );
}
