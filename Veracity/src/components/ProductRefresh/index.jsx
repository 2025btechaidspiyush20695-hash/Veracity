// ProductListPage.jsx
import React, { useState, useMemo } from "react";
import {
  Box,
  Grid,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Button,
  Paper
} from "@mui/material";
import { RiLayoutGridFill, RiListUnordered } from "react-icons/ri";
import { FiGrid, FiList } from "react-icons/fi";
import { AiOutlineSortAscending } from "react-icons/ai";
import Productitems from "./Productitems"; // tumhara provided card component

const mockProducts = Array.from({ length: 18 }).map((_, i) => ({
  id: i + 1,
  image: `https://via.placeholder.com/300x300?text=Product+${i + 1}`,
  brand: `Brand ${i + 1}`,
  title: `To be upload - product title ${i + 1}`,
  price: `₹999`,
  originalPrice: i % 3 === 0 ? `₹1299` : null,
  discount: i % 3 === 0 ? 23 : null,
  rating: 4.0,
  reviews: 12 + i,
  delivery: "Free Delivery",
  sponsored: false
}));

const SORT_OPTIONS = [
  { key: "relevance", label: "Relevance" },
  { key: "sales_desc", label: "Sales, highest to lowest" },
  { key: "name_asc", label: "Name, A to Z" },
  { key: "name_desc", label: "Name, Z to A" },
  { key: "price_asc", label: "Price, low to high" },
  { key: "price_desc", label: "Price, high to low" }
];

export default function ProductListPage() {
  const [viewMode, setViewMode] = useState("grid"); // grid or list
  const [anchorEl, setAnchorEl] = useState(null);
  const [sortKey, setSortKey] = useState("relevance");

  const sortedProducts = useMemo(() => {
    // For demo only: not real sorting logic for all keys.
    const arr = [...mockProducts];
    if (sortKey === "price_asc") {
      return arr.sort((a, b) => parseInt(a.price.replace(/[^\d]/g, "")) - parseInt(b.price.replace(/[^\d]/g, "")));
    } else if (sortKey === "price_desc") {
      return arr.sort((a, b) => parseInt(b.price.replace(/[^\d]/g, "")) - parseInt(a.price.replace(/[^\d]/g, "")));
    } else if (sortKey === "name_asc") {
      return arr.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortKey === "name_desc") {
      return arr.sort((a, b) => b.title.localeCompare(a.title));
    }
    // fallback: relevance or sales_desc (kept original order for demo)
    return arr;
  }, [sortKey]);

  const handleOpenSort = (e) => setAnchorEl(e.currentTarget);
  const handleCloseSort = () => setAnchorEl(null);
  const handleSelectSort = (key) => {
    setSortKey(key);
    handleCloseSort();
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 3 } }}>
      {/* Top actions row */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 2,
          gap: 2,
          flexWrap: "wrap"
        }}
      >
        {/* Left: view icons + count */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton
              size="small"
              onClick={() => setViewMode("grid")}
              aria-label="grid view"
              sx={{
                borderRadius: 1,
                bgcolor: viewMode === "grid" ? "#f5f5f5" : "transparent"
              }}
            >
              <RiLayoutGridFill style={{ width: 18, height: 18 }} />
            </IconButton>

            <IconButton
              size="small"
              onClick={() => setViewMode("list")}
              aria-label="list view"
              sx={{
                borderRadius: 1,
                bgcolor: viewMode === "list" ? "#f5f5f5" : "transparent"
              }}
            >
              <RiListUnordered style={{ width: 18, height: 18 }} />
            </IconButton>
          </Box>

          <Typography variant="body1" sx={{ fontWeight: 600 }}>
            There are {sortedProducts.length} products.
          </Typography>
        </Box>

        {/* Right: Sort By */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="body2" sx={{ mr: 0.5 }}>
            Sort By:
          </Typography>

          <Button
            variant="outlined"
            onClick={handleOpenSort}
            endIcon={<AiOutlineSortAscending />}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              borderColor: "#ddd",
              background: "#fff",
              "&:hover": { background: "#fff" }
            }}
          >
            {SORT_OPTIONS.find((o) => o.key === sortKey)?.label || "Relevance"}
          </Button>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleCloseSort}
            PaperProps={{
              sx: {
                minWidth: 220,
                // override default menu paper
                boxShadow: "0 6px 20px rgba(0,0,0,0.08)"
              }
            }}
            transformOrigin={{ horizontal: "right", vertical: "top" }}
            anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
          >
            {SORT_OPTIONS.map((opt) => (
              <MenuItem
                key={opt.key}
                selected={opt.key === sortKey}
                onClick={() => handleSelectSort(opt.key)}
                sx={{
                  textTransform: "none",
                  "&:hover": {
                    backgroundColor: "#FFD814", // yellow on hover
                    color: "#000"
                  },
                  // selected style
                  ...(opt.key === sortKey
                    ? {
                        backgroundColor: "#ffe79a",
                        "&:hover": { backgroundColor: "#FFD814" }
                      }
                    : {})
                }}
              >
                {opt.label}
              </MenuItem>
            ))}
          </Menu>
        </Box>
      </Box>

      {/* Product grid */}
      <Grid container spacing={3}>
        {sortedProducts.map((p) => (
          <Grid item key={p.id} xs={12} sm={6} md={3}>
            <Paper elevation={0} sx={{ p: 0 }}>
              <Productitems
                image={p.image}
                brand={p.brand}
                title={p.title}
                price={p.price}
                originalPrice={p.originalPrice}
                discount={p.discount}
                rating={p.rating}
                reviews={p.reviews}
                delivery={p.delivery}
                sponsored={p.sponsored}
              />
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}