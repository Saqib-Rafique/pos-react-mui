import React, { useEffect, useMemo, useState } from "react";
import {
  AppBar,
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  IconButton,
  Paper,
  Stack,
  TextField,
  Toolbar,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import SearchIcon from "@mui/icons-material/Search";
import { Background } from "./components/Background";
import ProductFormDialog from "./components/ProductFormDialog";
import ProductList from "./components/ProductList";
import type { ApiProduct } from "./types";
import {
  createProduct,
  deleteProduct,
  listProducts,
  updateProduct,
} from "./api/fakestore";

type Modal =
  | { open: false }
  | { open: true; mode: "create" | "edit"; product?: ApiProduct };

export default function App() {
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState<Modal>({ open: false });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const list = await listProducts();
      setProducts(list.slice().sort((a, b) => b.id - a.id));
    } catch {
      setError("Failed to load products from the API.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.slice().sort((a, b) => b.id - a.id);
    if (!q) return list;
    return list.filter((p) => p.title.toLowerCase().includes(q));
  }, [products, query]);

  function openCreate() {
    setModal({ open: true, mode: "create" });
  }
  function openEdit(p: ApiProduct) {
    setModal({ open: true, mode: "edit", product: p });
  }
  function closeModal() {
    setModal({ open: false });
  }

  async function addProduct(data: Omit<ApiProduct, "id" | "rating">) {
    setBusy(true);
    setError(null);
    try {
      const created = await createProduct(data);
      setProducts((prev) => [created, ...prev]);
      closeModal();
    } catch {
      setError("Failed to add product. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function editProduct(data: Omit<ApiProduct, "id" | "rating">) {
    const cur = modal.open ? modal.product : undefined;
    if (!cur) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await updateProduct(cur.id, data);
      setProducts((prev) => prev.map((p) => (p.id === cur.id ? updated : p)));
      closeModal();
    } catch {
      setError("Failed to update product. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(p: ApiProduct) {
    const ok = window.confirm(`Delete "${p.title}"?`);
    if (!ok) return;
    setBusy(true);
    setError(null);
    try {
      await deleteProduct(p.id);
      setProducts((prev) => prev.filter((x) => x.id !== p.id));
    } catch {
      setError("Failed to delete product. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Background>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: "rgba(11,18,32,0.78)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(255,255,255,0.10)",
        }}
      >
        <Toolbar>
          <Container maxWidth="lg" sx={{ px: { xs: 0, sm: 2 } }}>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              gap={2}
            >
              <Stack direction="row" spacing={1.2} alignItems="center">
                <IconButton
                  size="small"
                  color="primary"
                  sx={{
                    bgcolor: "rgba(79,140,255,0.15)",
                    border: "1px solid rgba(79,140,255,0.30)",
                    borderRadius: 3,
                  }}
                >
                  <Inventory2OutlinedIcon />
                </IconButton>
                <Box>
                  <Typography variant="h6" fontWeight={900} lineHeight={1.1}>
                    Point of Sale
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Products catalog (FakeStore API)
                  </Typography>
                </Box>
              </Stack>

              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={openCreate}
                disabled={busy}
              >
                Add Product
              </Button>
            </Stack>
          </Container>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Stack spacing={2.2}>
          {error ? (
            <Alert
              severity="error"
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => void refresh()}
                >
                  Retry
                </Button>
              }
              sx={{ border: "1px solid rgba(255,255,255,0.12)" }}
            >
              {error}
            </Alert>
          ) : null}

          <Paper
            elevation={0}
            sx={{ p: 2.2, border: "1px solid rgba(255,255,255,0.10)" }}
          >
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              alignItems={{ xs: "stretch", md: "center" }}
              justifyContent="space-between"
            >
              <TextField
                fullWidth
                label="Search products by name"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                disabled={loading}
                InputProps={{
                  startAdornment: (
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        mr: 1.2,
                        color: "text.secondary",
                      }}
                    >
                      <SearchIcon fontSize="small" />
                    </Box>
                  ),
                }}
              />

              <Stack
                direction="row"
                spacing={2}
                justifyContent="flex-end"
                sx={{ minWidth: { md: 280 } }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    px: 2,
                    py: 1.4,
                    border: "1px solid rgba(255,255,255,0.10)",
                    flex: 1,
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Total
                  </Typography>
                  <Typography variant="h6" fontWeight={900}>
                    {loading ? <CircularProgress size={18} /> : products.length}
                  </Typography>
                </Paper>
                <Paper
                  elevation={0}
                  sx={{
                    px: 2,
                    py: 1.4,
                    border: "1px solid rgba(255,255,255,0.10)",
                    flex: 1,
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Showing
                  </Typography>
                  <Typography variant="h6" fontWeight={900}>
                    {loading ? <CircularProgress size={18} /> : filtered.length}
                  </Typography>
                </Paper>
              </Stack>
            </Stack>
          </Paper>

          <ProductList
            products={loading ? [] : filtered}
            onEdit={openEdit}
            onDelete={onDelete}
          />
        </Stack>
      </Container>

      <ProductFormDialog
        open={modal.open}
        mode={modal.open ? modal.mode : "create"}
        initial={
          modal.open && modal.mode === "edit" ? modal.product : undefined
        }
        onClose={closeModal}
        onSubmit={
          modal.open && modal.mode === "edit" ? editProduct : addProduct
        }
        submitting={busy}
      />
    </Background>
  );
}
