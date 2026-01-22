import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import ImageIcon from "@mui/icons-material/Image";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { ApiProduct, ProductDraft } from "../types";
import { processProductImage } from "../utils/image";

type Props = {
  open: boolean;
  mode: "create" | "edit";
  initial?: ApiProduct;
  onClose: () => void;
  onSubmit: (data: Omit<ApiProduct, "id" | "rating">) => void;
  submitting?: boolean;
};

type Errors = Partial<Record<keyof ProductDraft, string>> & { form?: string };

function toDraft(p?: ApiProduct): ProductDraft {
  return {
    title: p?.title ?? "",
    price: p ? String(p.price) : "",
    category: p?.category ?? "",
    description: p?.description ?? "",
    image: p?.image
  };
}

function validate(d: ProductDraft): Errors {
  const e: Errors = {};
  const title = d.title.trim();
  if (!title) e.title = "Product title is required.";
  if (title.length > 80) e.title = "Title must be 80 characters or less.";

  const priceStr = d.price.trim();
  if (!priceStr) e.price = "Price is required.";
  const n = Number(priceStr);
  if (priceStr && (!Number.isFinite(n) || n < 0)) e.price = "Price must be a valid non-negative number.";

  const category = d.category.trim();
  if (!category) e.category = "Category is required.";
  if (category.length > 40) e.category = "Category must be 40 characters or less.";

  if (d.description.trim().length > 240) e.description = "Description must be 240 characters or less.";

  return e;
}

export default function ProductFormDialog({ open, mode, initial, onClose, onSubmit, submitting }: Props) {
  const [draft, setDraft] = useState<ProductDraft>(() => toDraft(initial));
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [imageMeta, setImageMeta] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    setDraft(toDraft(initial));
    setErrors({});
    setBusy(false);
    setImageMeta(null);
  }, [open, mode, initial]);

  const title = mode === "create" ? "Add Product" : "Edit Product";

  const canSave = useMemo(() => Object.keys(validate(draft)).length === 0 && !busy && !submitting, [draft, busy, submitting]);

  function setField<K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) {
    setDraft((p) => ({ ...p, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined, form: undefined }));
  }

  async function onPickFile(file: File | null) {
    if (!file) return;
    setBusy(true);
    setErrors((p) => ({ ...p, form: undefined }));

    const res = await processProductImage(file, 200, 200);
    setBusy(false);

    if (!res.ok) {
      setErrors((p) => ({ ...p, form: res.error }));
      return;
    }

    setImageMeta({ w: res.width, h: res.height });
    setField("image", res.dataUrl);
  }

  function removeImage() {
    setImageMeta(null);
    setField("image", undefined);
  }

  function submit() {
    const v = validate(draft);
    if (Object.keys(v).length > 0) {
      setErrors(v);
      return;
    }
    const priceNum = Number(draft.price.trim());
    onSubmit({
      title: draft.title.trim(),
      price: priceNum,
      category: draft.category.trim(),
      description: draft.description.trim(),
      image: draft.image ?? ""
    });
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
          <Box>
            <Typography variant="h6" fontWeight={800}>
              {title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Image will be resized to fit within <strong>200×200</strong>.
            </Typography>
          </Box>
        </Stack>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 2 }}>
        <Stack spacing={2}>
          {errors.form ? <Alert severity="error">{errors.form}</Alert> : null}

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              fullWidth
              label="Title *"
              value={draft.title}
              onChange={(e) => setField("title", e.target.value)}
              error={Boolean(errors.title)}
              helperText={errors.title ?? " "}
              inputProps={{ maxLength: 80 }}
            />
            <TextField
              fullWidth
              label="Price *"
              value={draft.price}
              onChange={(e) => setField("price", e.target.value)}
              error={Boolean(errors.price)}
              helperText={errors.price ?? " "}
              inputProps={{ inputMode: "decimal" }}
            />
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              fullWidth
              label="Category *"
              value={draft.category}
              onChange={(e) => setField("category", e.target.value)}
              error={Boolean(errors.category)}
              helperText={errors.category ?? " "}
              inputProps={{ maxLength: 40 }}
            />

            <Box sx={{ flex: 1 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<ImageIcon />}
                  disabled={busy || Boolean(submitting)}
                  sx={{ borderStyle: "dashed" }}
                >
                  Upload Image
                  <input
                    hidden
                    type="file"
                    accept="image/*"
                    onChange={(e) => onPickFile(e.target.files?.[0] ?? null)}
                  />
                </Button>

                {draft.image ? (
                  <Button
                    variant="outlined"
                    color="secondary"
                    startIcon={<DeleteOutlineIcon />}
                    onClick={removeImage}
                    disabled={busy || Boolean(submitting)}
                  >
                    Remove
                  </Button>
                ) : null}

                <Typography variant="body2" color="text.secondary">
                  {busy ? "Processing..." : "PNG/JPEG/WEBP/GIF"}
                </Typography>
              </Stack>

              <Stack direction="row" spacing={2} alignItems="center">
                <Box
                  sx={{
                    width: 96,
                    height: 96,
                    borderRadius: 2.5,
                    overflow: "hidden",
                    border: "1px solid rgba(255,255,255,0.14)",
                    bgcolor: "rgba(0,0,0,0.15)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  {draft.image ? (
                    <Box component="img" src={draft.image} alt="Preview" sx={{ width: "100%", height: "100%", objectFit: "contain" }} />
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No image
                    </Typography>
                  )}
                </Box>

                <Typography variant="body2" color="text.secondary">
                  Preview (≤200×200)
                  {imageMeta ? ` • ${imageMeta.w}×${imageMeta.h}` : ""}
                </Typography>
              </Stack>
            </Box>
          </Stack>

          <TextField
            fullWidth
            label="Description"
            value={draft.description}
            onChange={(e) => setField("description", e.target.value)}
            error={Boolean(errors.description)}
            helperText={errors.description ?? `${draft.description.trim().length}/240`}
            multiline
            rows={4}
            inputProps={{ maxLength: 240 }}
          />
        </Stack>
      </DialogContent>

      <Divider />

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} variant="text" disabled={Boolean(submitting)}>
          Cancel
        </Button>
        <Button onClick={submit} variant="contained" disabled={!canSave}>
          {mode === "create" ? "Add Product" : "Save Changes"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
