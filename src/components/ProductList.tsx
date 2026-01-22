import React from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { ApiProduct } from "../types";

type Props = {
  products: ApiProduct[];
  onEdit: (p: ApiProduct) => void;
  onDelete: (p: ApiProduct) => void;
};

function money(n: number) {
  return `$${n.toFixed(2)}`;
}

export default function ProductList({ products, onEdit, onDelete }: Props) {
  return (
    <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid rgba(255,255,255,0.10)" }}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell sx={{ width: 84 }}>Image</TableCell>
            <TableCell>Title</TableCell>
            <TableCell sx={{ width: 160 }}>Price</TableCell>
            <TableCell sx={{ width: 180 }}>Category</TableCell>
            <TableCell sx={{ width: 220 }}>Actions</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {products.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5}>
                <Box sx={{ py: 5, textAlign: "center" }}>
                  <Typography variant="h6" fontWeight={800} sx={{ mb: 0.5 }}>
                    No products
                  </Typography>
                  <Typography color="text.secondary">Add your first product to get started.</Typography>
                </Box>
              </TableCell>
            </TableRow>
          ) : (
            products.map((p) => (
              <TableRow key={p.id} hover>
                <TableCell>
                  <Avatar
                    variant="rounded"
                    src={p.image}
                    alt={p.title}
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 3,
                      bgcolor: "rgba(0,0,0,0.18)",
                      border: "1px solid rgba(255,255,255,0.14)"
                    }}
                  >
                    {p.title.slice(0, 1).toUpperCase()}
                  </Avatar>
                </TableCell>

                <TableCell>
                  <Stack spacing={0.4}>
                    <Typography fontWeight={800}>{p.title}</Typography>
                    {p.description ? (
                      <Typography variant="body2" color="text.secondary" sx={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        {p.description}
                      </Typography>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        —
                      </Typography>
                    )}
                  </Stack>
                </TableCell>

                <TableCell>
                  <Chip label={money(p.price)} color="primary" variant="outlined" />
                </TableCell>

                <TableCell>
                  <Typography color="text.secondary">{p.category || "—"}</Typography>
                </TableCell>

                <TableCell>
                  <Stack direction="row" spacing={1}>
                    <Button variant="outlined" size="small" startIcon={<EditOutlinedIcon />} onClick={() => onEdit(p)}>
                      Edit
                    </Button>
                    <Button variant="outlined" size="small" color="secondary" startIcon={<DeleteOutlineIcon />} onClick={() => onDelete(p)}>
                      Delete
                    </Button>
                  </Stack>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
